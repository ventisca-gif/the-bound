// ============================================================
// 8.60 · Cada clase se juega distinta (Ventisca: «pez, asesino y mago y arquero… que no se parezcan tanto, no hacerla op
// con todo lo que hay, que todas se puedan hacer frente»). Una mecánica propia por clase, desde el nivel CM_LV, sin botones nuevos:
// - Pez · Olor a sangre: cada golpe añade una gota al enemigo (máx. 5) y sangra. Con 5, tu próximo ⚔ lo devora: gran
//   mordisco y te curas. Furia del Abismo (z12) llena las gotas el doble de rápido.
// - Asesino · Paso de sombra: si esquivas justo antes del golpe te vuelves sombra (no te dan un momento) y tu próximo
//   golpe es crítico y más fuerte.
// - Mago · Círculo arcano: si te plantas en combate sale un círculo. Cada hechizo lanzado dentro enciende una runa; Cada habilidad (o cuatro golpes) dentro enciende una runa sobre el enemigo con el elemento que más usaste. Dentro recibes algo menos de daño.
// - Arquero · Punto débil: una marca en un lado del enemigo. Si disparas desde ese lado, crítico seguro y la marca cambia.
// Así el mago gana plantado y el arquero moviéndose; el pez, pegándose; el asesino, esquivando.
// PvP: las cuatro funcionan contra jugadores. Además ⚔ y las habilidades de clase ya apuntan al rival si no hay un
// monstruo más cerca (antes Golpe Sombrío, Ejecución, Mil Cortes, Agarre y las marcas decían «Sin objetivo cercano»).
// Equilibrio en duelo: CM_PVP (por clase y nivel), medido con duelos completos en tests/clases860/. PVP_CLS no cambia.
// Lo que viaja por la red es lo de siempre (daño y efectos): sirve con amigos que aún tengan una versión anterior.
// Coste: nada fuera de combate; dibujos hechos una vez a 2×.
// ============================================================
SAVEKEYS.push('cmSeen');
const CM_LV = 10, CM_CLS = { pez: 1, asesino: 1, mago: 1, arquero: 1 };
const CM = { n: {}, bl: [], pb: new Map(), devCd: 0, dev: 0, rollT: -9, shT: 0, shCd: 0, circ: null, still: 0, px0: 0, py0: 0, cirCd: 0, orb: 0, ru: null, ruT: 0, wk: null, wkNx: 0, aim: 0, prox: new Map(), pm: null, tick: 0 };
const CM_N = {
  pez: [L2('Olor a sangre', 'Scent of blood'), L2('Cada golpe suma una gota de sangre. Con 5 gotas, tu próximo ⚔ devora al enemigo y te cura.', 'Every hit adds a drop of blood. At 5 drops, your next ⚔ devours the enemy and heals you.'), '#ff5a6a'],
  asesino: [L2('Paso de sombra', 'Shadow step'), L2('Esquiva justo antes del golpe: te vuelves sombra y tu próximo golpe es un crítico más fuerte.', 'Dodge right before the hit: you turn into a shadow and your next hit is a stronger critical.'), '#c08aff'],
  mago: [L2('Círculo arcano', 'Arcane circle'), L2('Quédate quieto en combate y saldrá tu círculo. Cada habilidad (o cuatro golpes) enciende una runa; con tres, estallan sobre el enemigo.', 'Stand still in combat and your circle appears. Each skill (or four hits) lights a rune; with three, they explode on the enemy.'), '#8ab8ff'],
  arquero: [L2('Punto débil', 'Weak spot'), L2('Busca la marca dorada junto al enemigo y dispara desde ese lado: crítico seguro. Luego cambia de sitio.', 'Look for the golden mark beside the enemy and shoot from that side: guaranteed critical. Then it moves.'), '#ffd23a'] };
const cmOn = c => { const P = G.P; return !!(P && P.cls === c && P.lv >= CM_LV && !P.dead && !P.spect); };
const cmCount = k => { CM.n[k] = (CM.n[k] || 0) + 1; };
const cmPv = () => typeof pvpOn === 'function' && pvpOn();
// golpes propios: ni invocaciones, ni hijos, ni los que ya son de la mecánica
const cmMine = src => !(src && (src.cm || src.summon || src.kid || src.kidShot || src.kidE || src.pet || src.crew));
// ---------- equilibrio en duelo: [nivel, factor] por clase; entre niveles se interpola ----------
const CM_PVP = { guerrero: [[60, 1.34], [150, 1.24], [300, 1.05], [500, 1.16], [700, 1.19]],
  pez: [[60, 1.06], [150, 0.48], [300, 0.48], [500, 0.55], [700, 0.53]],
  asesino: [[60, 0.88], [150, 0.76], [300, 0.99], [500, 0.90], [700, 0.89]],
  mago: [[60, 0.98], [150, 1.39], [300, 1.47], [500, 1.42], [700, 1.39]],
  arquero: [[60, 1.19], [150, 1.54], [300, 2.06], [500, 1.73], [700, 1.86]],
  bardo: [[60, 1.21], [150, 1.30], [300, 0.74], [500, 0.83], [700, 0.81]],
  invocador: [[60, 0.51], [150, 0.72], [300, 0.81], [500, 0.77], [700, 0.77]] };
function cmPvpK(c, lv) { const T_ = CM_PVP[c]; if (!T_) return 1; if (lv <= T_[0][0]) return T_[0][1]; for (let i = 1; i < T_.length; i++) if (lv <= T_[i][0]) { const [a, x] = T_[i - 1], [b, y] = T_[i]; return x + (y - x) * (lv - a) / (b - a); } return T_[T_.length - 1][1]; }

// ---------- dibujos (una vez, a 2×) ----------
const CM_SPR = {};
function cmSpr(k) { if (CM_SPR[k]) return CM_SPR[k];
  const mk = (w, h, f, ol) => { const c = mkCanvas(w * 2, h * 2), g = c.getContext('2d');
    const r = (x, y, a, b, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), a, b); };
    const el = (cx, cy, rx, ry, col) => { g.fillStyle = col; for (let y = -ry; y <= ry; y++) { const hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry)))); g.fillRect(Math.round(cx - hw), Math.round(cy + y), hw * 2, 1); } };
    const poly = (p, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
    g.imageSmoothingEnabled = false; f(g, r, el, poly); if (ol && typeof r7Outline === 'function') r7Outline(c, ol); return c; };
  let c;
  if (k === 'gota' || k === 'gota0') { const on = k === 'gota'; c = mk(7, 8, (g, r, el, poly) => { poly([7, 1, 11, 8, 3, 8], on ? '#c01828' : 'rgba(40,16,22,.7)'); el(7, 9, 4.4, 4, on ? '#d8283a' : 'rgba(40,16,22,.7)'); if (on) { el(7, 10, 3, 2.4, '#a01020'); r(5, 7, 2, 3, '#ff8a94'); r(5, 6, 1, 1, '#ffffff'); } }, on ? '#3a0610' : '#120608'); }
  else if (k === 'fauceA' || k === 'fauceB') { const up = k === 'fauceA'; c = mk(46, 22, (g, r, el, poly) => { const f = y => up ? y : 43 - y;
      const S = (pts, col) => poly(pts.map((v, i) => i % 2 ? f(v) : v), col);
      S([4, 30, 8, 14, 22, 5, 46, 2, 70, 5, 84, 14, 88, 30, 80, 24, 46, 17, 12, 24], '#1a5a78'); S([8, 26, 12, 14, 24, 7, 46, 4, 68, 7, 80, 14, 84, 26, 78, 21, 46, 13, 14, 21], '#3a94b8'); S([16, 14, 26, 9, 46, 6, 60, 8, 46, 9, 28, 12], '#9ae4f4');
      S([12, 24, 46, 17, 80, 24, 78, 29, 46, 22, 14, 29], '#b82a40'); S([15, 25, 46, 18.5, 77, 25, 76, 27, 46, 21, 16, 27], '#f0687a');
      for (let i = 0; i < 9; i++) { const x = 13 + i * 7.6, d = Math.abs(i - 4) * 1.3, h = i % 2 ? 11 : 15; S([x, 22.5 + d * .9, x + 6.4, 22.5 + d * .9, x + 3.2, 22.5 + d * .9 + h], '#c8d4dc'); S([x + .8, 22.5 + d * .9, x + 4, 22.5 + d * .9, x + 3, 21.5 + d * .9 + h], '#ffffff'); } }, '#0a2230'); }
  else if (k === 'humo') c = mk(20, 20, (g, r, el) => { for (const [x, y, s, a] of [[20, 24, 13, '#1c0f30'], [12, 20, 9, '#2c1848'], [28, 18, 10, '#2c1848'], [20, 13, 9, '#46286e'], [16, 22, 6, '#46286e'], [25, 12, 5, '#7a4cb0'], [14, 14, 3, '#7a4cb0']]) el(x, y, s, s * .86, a); r(23, 8, 3, 2, '#c8a0ff'); r(11, 13, 2, 2, '#c8a0ff'); });
  else if (k === 'tajo') c = mk(44, 44, (g, r, el, poly) => { const luna = (R, w, col, a0, a1) => { const p = []; for (let i = 0; i <= 24; i++) { const a = a0 + (a1 - a0) * i / 24; p.push(40 + Math.cos(a) * R, 48 + Math.sin(a) * R); } for (let i = 24; i >= 0; i--) { const t = i / 24, a = a0 + (a1 - a0) * t, q = R - w * Math.sin(t * Math.PI); p.push(40 + Math.cos(a) * q, 48 + Math.sin(a) * q); } poly(p, col); }; luna(43, 21, '#2a1248', -2.75, .75); luna(41, 16, '#7a3ac8', -2.65, .65); luna(39.5, 10, '#c890ff', -2.5, .5); luna(38.5, 5, '#ffffff', -2.3, .3); });
  else if (k === 'circulo') c = mk(88, 54, (g) => { g.imageSmoothingEnabled = true; const E_ = (r, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.ellipse(88, 54, r, r * .6, 0, 0, 7); g.stroke(); };
      const gr = g.createRadialGradient(88, 90, 6, 88, 90, 84); gr.addColorStop(0, 'rgba(110,150,255,.30)'); gr.addColorStop(.7, 'rgba(90,110,240,.16)'); gr.addColorStop(1, 'rgba(90,90,240,.30)'); g.save(); g.scale(1, .6); g.fillStyle = gr; g.beginPath(); g.arc(88, 90, 82, 0, 7); g.fill(); g.restore();
      E_(83, 6, 'rgba(20,18,70,.65)'); E_(83, 3, '#7a9cff'); E_(83, 1.2, '#e8f0ff'); E_(69, 4, 'rgba(20,18,70,.5)'); E_(69, 1.8, '#9a7aff'); E_(26, 1.8, '#9a7aff');
      const L_ = (pts, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.stroke(); };
      for (const s of [0, 1]) { const T_ = [0, 1, 2].map(i => { const a = -Math.PI / 2 + s * Math.PI + i * 2.0944; return [88 + Math.cos(a) * 69, 54 + Math.sin(a) * 69 * .6]; }); L_(T_, 'rgba(20,18,70,.5)', 4); L_(T_, s ? '#6a8aff' : '#a88aff', 1.8); }
      for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, x = 88 + Math.cos(a) * 76, y = 54 + Math.sin(a) * 76 * .6; g.fillStyle = '#dfe8ff'; g.fillRect(Math.round(x) - 1, Math.round(y) - 3, 2, 6); if (i % 3 === 0) g.fillRect(Math.round(x) - 3, Math.round(y) - 3, 6, 2); else if (i % 3 === 1) g.fillRect(Math.round(x) - 1, Math.round(y), 4, 2); } });
  else if (/^runa_/.test(k)) { const [a, b, d] = { fuego: ['#7a1e08', '#ff7a2a', '#ffe090'], hielo: ['#0e4a78', '#5ac8ff', '#f0fcff'], arcano: ['#3a1a7a', '#a878ff', '#f4e8ff'], off: ['#1a1a30', '#3a3e62', '#5a608a'] }[k.slice(5)];
    c = mk(11, 14, (g, r, el, poly) => { poly([11, 1, 20, 8, 18, 22, 11, 27, 4, 22, 2, 8], a); poly([11, 3, 18, 9, 16.5, 21, 11, 25, 5.5, 21, 4, 9], b); poly([11, 3, 11, 25, 5.5, 21, 4, 9], a); r(10, 8, 2, 12, d); r(7, 10, 8, 2, d); r(6, 15, 4, 2, d); r(12, 17, 4, 2, d); }, '#0c0a1c'); }
  else if (/^estallo_/.test(k)) { const C_ = { fuego: ['#8a1e08', '#ff6a1a', '#ffc040', '#fffbe0'], hielo: ['#14588a', '#4ab8ff', '#b0ecff', '#ffffff'], arcano: ['#3a1a8a', '#8a5aff', '#d0b0ff', '#ffffff'] }[k.slice(8)];
    c = mk(64, 64, (g, r, el, poly) => { [[62, 26, 14], [52, 22, 14], [38, 17, 14], [24, 11, 10]].forEach(([R, q, n], i) => { const p = []; for (let j = 0; j < n * 2; j++) { const a = j / (n * 2) * 6.283 + i * .2, rr = j % 2 ? q : R * (j % 4 ? .78 : 1); p.push(64 + Math.cos(a) * rr, 64 + Math.sin(a) * rr); } poly(p, C_[i]); }); for (let i = 0; i < 12; i++) { const a = i * .5236 + .2, R = 46 + (i % 3) * 6; r(64 + Math.cos(a) * R, 64 + Math.sin(a) * R, 3, 3, C_[2 + (i & 1)]); } }); }
  else if (k === 'marca') c = mk(17, 17, (g, r, el, poly) => { g.imageSmoothingEnabled = true; const ring = (R, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(17, 17, R, 0, 7); g.stroke(); }; ring(11, 7, '#4a2e04'); ring(11, 4, '#e8a818'); ring(11.5, 1.6, '#fff2a8');
      for (let i = 0; i < 4; i++) { g.save(); g.translate(17, 17); g.rotate(i * Math.PI / 2); poly([-3.4, -16, 3.4, -16, 0, -7], '#4a2e04'); poly([-2, -15, 2, -15, 0, -8.5], '#ffe070'); g.restore(); } el(17, 17, 3.6, 3.6, '#6a0c14'); el(17, 17, 2.6, 2.6, '#ff3a44'); r(15, 15, 2, 2, '#ffd0d0'); });
  else if (k === 'golpe') c = mk(40, 40, (g, r, el, poly) => { const star = (R, q, n, col, o) => { const p = []; for (let j = 0; j < n * 2; j++) { const a = j / (n * 2) * 6.283 + o, rr = j % 2 ? q : R * (j % 4 ? .62 : 1); p.push(40 + Math.cos(a) * rr, 40 + Math.sin(a) * rr); } poly(p, col); }; star(39, 9, 8, '#8a5204', 0); star(35, 7.5, 8, '#ffb820', 0); star(26, 6, 8, '#fff0a0', 0); el(40, 40, 6, 6, '#ffffff'); });
  return (CM_SPR[k] = c || mkCanvas(2, 2)); }
const cmDraw = (k, x, y, s, a) => { const c = cmSpr(k), w = c.width / 2 * (s || 1), h = c.height / 2 * (s || 1); if (a !== undefined) ctx.globalAlpha = Math.max(0, Math.min(1, a)); ctx.drawImage(c, Math.round((x - w / 2) * 2) / 2, Math.round((y - h / 2) * 2) / 2, w, h); if (a !== undefined) ctx.globalAlpha = 1; };
function cmWarm() { const L = { pez: ['gota', 'gota0', 'fauceA', 'fauceB'], asesino: ['humo', 'tajo'], mago: ['circulo', 'runa_off', 'runa_fuego', 'runa_hielo', 'runa_arcano', 'estallo_fuego', 'estallo_hielo', 'estallo_arcano'], arquero: ['marca', 'golpe'] }[G.P && G.P.cls]; if (!L) return; const k = L.find(q => !CM_SPR[q]); if (k) cmSpr(k); }
// lo que también ven los demás jugadores (los efectos «custom» no viajan): anillo y chispas normales
const cmShow = nfxWrap((x, y, r, col, c2) => { addFx({ type: 'ring', x, y, r, dur: 0.35, col }); burst(x, y - 10, OPT.on ? 8 : 16, { sp: 90, up: 40, g: 90, life: 0.5, c: [col, c2, '#ffffff'], s: 2 }); });

// ---------- apuntar al rival ----------
function cmRival(r) { if (!cmPv()) return null; const P = G.P; let b = null, bd = r * r; for (const t of pvpTargets()) { const d = dist2(t.x, t.y, P.x, P.y); if (d < bd) { bd = d; b = t; } } return b; }
// hace de «enemigo» para el código de las habilidades; lo que le pegan pasa por pvpHit
function cmProxy(r) { let p = CM.prox.get(r.id); if (!p || p.cmpv !== r) { p = { type: 'cmpv', cmpv: r, boss: 1, hp: 1e9, maxhp: 1e9, atk: 0, df: 0, lv: r.lv || 1, rad: 8, hgt: 30, state: 'fight', name: r.name || '', mid: '', def: { n: r.name || '', fam: '', art: ['slime', 'green'], drops: [] }, stun: 0, freeze: 0, slow: 0, root: 0, poison: 0, burn: 0, mark: 0, markP: 0, flash: 0 };
    for (const k of ['x', 'y', 'L', 'map']) Object.defineProperty(p, k, { get: () => r[k], set() { } }); Object.defineProperty(p, 'dying', { get: () => !!(r.dead || r.dn), set() { } }); if (CM.prox.size > 12) CM.prox.clear(); CM.prox.set(r.id, p); } return p; }
hookAfter('nearestMob', (m, x, y, r) => { if (!CM.aim || !cmPv()) return; let b = null, bd = r * r; for (const t of pvpTargets()) { const d = dist2(t.x, t.y, x, y); if (d < bd) { bd = d; b = t; } } if (b && (!m || dist2(m.x, m.y, x, y) > bd)) return cmProxy(b); });
const cmAim = (next, a) => { if (!cmPv()) return next(...a); CM.aim++; try { return next(...a); } finally { CM.aim--; } };
hookAround('useSkill', (next, slot, ...a) => { const P = G.P, id = P && P.slots && P.slots[slot], s = id && SK[id]; if (!s || s.cls !== P.cls || !cmPv()) return next(slot, ...a); const r = cmAim(next, [slot, ...a]);
  for (const p of CM.prox.values()) if (p.mark > 0) { CM.pm = { r: p.cmpv, t: G.t + 10, p: p.markP }; p.mark = 0; } return r; });
hookAround('basicAttack', (next, ...a) => cmAim(next, a));
hookAround('delayAct', (next, t, f, ...a) => next(t, CM.aim ? () => { CM.aim++; try { return f(); } finally { CM.aim--; } } : f, ...a));
hookBefore('hitMob', (m, base) => { if (!m || !m.cmpv) return; if (!m.dying && base > 0) pvpHit(m.cmpv, base); return HOOK_SKIP; });

// ---------- PEZ: olor a sangre ----------
const PZB = { max: 5, every: 0.3, last: 6, dot: 0.03, bite: 2.4, heal: 6, cd: 7 };
const cmBuffOn = id => !!(G.P.buffs && G.P.buffs.some(b => b.id === id));
function cmBlood(o, isR) { let b = isR ? CM.pb.get(o) : o._cb; if (!b || b.t < G.t) { b = { n: 0, t: 0, nx: 0, dt: 1 }; if (isR) CM.pb.set(o, b); else { o._cb = b; if (CM.bl.length > 23) CM.bl.shift(); if (!CM.bl.includes(o)) CM.bl.push(o); } }
  if (G.t < b.nx) return b; b.nx = G.t + PZB.every; b.t = G.t + PZB.last; const n0 = b.n; b.n = Math.min(PZB.max, b.n + (cmBuffOn('z12') ? 2 : 1)); if (b.n > n0) b.pop = G.t; return b; }
function cmDevTarget() { const P = G.P; if (G.t < CM.devCd) return null; let best = null, bd = 58 * 58; const L = [];
  for (const m of CM.bl) if (m._cb && m._cb.n >= PZB.max && m._cb.t > G.t && !m.dying && !m.remove && m.map === P.map && !m.invuln) L.push(m); if (cmPv()) for (const [r, b] of CM.pb) if (b.n >= PZB.max && b.t > G.t && !r.dead && r.map === P.map) L.push(r);
  for (const m of L) { const d = dist2(m.x, m.y, P.x, P.y); if (d < bd) { bd = d; best = m; } } return best; }
hookAround('basicAttack', (next, ...a) => { const P = G.P; if (!cmOn('pez') || P.busy > 0 || P.atkCd > 0 || P.job || P.fishing || P.riding) return next(...a); const t = cmDevTarget(); if (!t) return next(...a); cmDevour(t); });
function cmDevour(t) { const P = G.P, rv = t.type === 'remote' || !t.def, b = rv ? CM.pb.get(t) : t._cb, D = Math.max(0, Math.hypot(t.x - P.x, t.y - P.y) - 16), a = Math.atan2(t.y - P.y, t.x - P.x);
  CM.devCd = G.t + PZB.cd; CM.dev = 0; b.n = 0; b.nx = G.t + 0.5; cmCount('devora'); P.dir = dirFromVec(t.x - P.x, t.y - P.y); setAnim(P, 'atk'); P.loopAnim = false; P.atkCd = P.S.aspd; P.busy = 0.34; P.combatT = G.t;
  for (let k = 1; k <= 5; k++) delayAct(k * 0.025, () => moveEnt(G.map, P, Math.cos(a) * D / 5, Math.sin(a) * D / 5));
  addFx({ type: 'custom', x: t.x, y: t.y, dur: 0.55, draw: (f, sx, sy, k) => { sx = t.x - G.cam.x; sy = t.y - G.cam.y - 14; const o = k < 0.38 ? 1 - Math.pow(k / 0.38, 3) : 0, al = k > 0.62 ? 1 - (k - 0.62) / 0.38 : Math.min(1, k * 8), s = 1.15 + (k < 0.38 ? 0.12 * (1 - k) : 0.1 * Math.sin((k - 0.38) * 9)); cmDraw('fauceA', sx, sy - 8 - 20 * o, s, al); cmDraw('fauceB', sx, sy + 9 + 20 * o, s, al); } });
  delayAct(0.2, () => { if (t.dying || t.dead || t.remove) return; const heal = PZB.heal; let kill = false;
    if (rv) pvpHit(t, P.S.atk * PZB.bite); else { hitMob(t, P.S.atk * PZB.bite, { cm: 1, critB: 20, stun: 0.5, noLearn: 1 }); kill = !!(t.dying || t.hp <= 0); }
    const h = Math.round(P.S.maxhp * heal * (kill ? 2 : 1) / 100 * (rv ? 0.4 : 1)); P.hp = Math.min(P.S.maxhp, P.hp + h); floatText(P.x, P.y - 44, '+' + h, '#6aff7a'); floatText(t.x, t.y - 46, L2('¡DEVORADO!', 'DEVOURED!'), '#ff8a94', true);
    cmShow(t.x, t.y, 24, '#d8283a', '#7ae8f8'); G.shake = Math.max(G.shake, 5); G.hitstop = Math.max(G.hitstop, 0.08); sfx('crit'); vibrate(25); }); }
hookAfter('hitMob', (d, m, base, src) => { if (!(d > 0) || !m || m.dying || m.ghost || !cmOn('pez') || !cmMine(src)) return; cmBlood(m, false); });
function cmPezTick(dt) { if (!CM.bl.length && !CM.pb.size) return; const P = G.P, on = cmOn('pez');
  for (let i = CM.bl.length - 1; i >= 0; i--) { const m = CM.bl[i], b = m._cb; if (!on || !b || b.t < G.t || m.dying || m.remove || m.map !== P.map) { CM.bl.splice(i, 1); if (b) b.t = 0; continue; }
    b.dt -= dt; if (b.dt <= 0) { b.dt = 1; if (b.n > 0 && !m.invuln && !m.ghost) hitMob(m, P.S.atk * PZB.dot * b.n, { cm: 1, summon: 1, noLearn: 1, pfx: 1 }); } }
  for (const [r, b] of CM.pb) if (b.t < G.t || r.map !== P.map) CM.pb.delete(r); }

// ---------- ASESINO: paso de sombra ----------
const ASB = { win: 0.34, dur: 1.8, ifr: 0.7, mul: 1.7, cd: 7, cdPvp: 9 };
function cmThreat() { const P = G.P; for (const m of G.ents) { if (m.map !== P.map || m.remove) continue;
    if (m.type === 'mob' && !m.dying) { if (m.state === 'windup' && m.wu < 0.34 && dist2(m.x, m.y, P.x, P.y) < ((m.range || 20) + 26) ** 2) return true; if ((m.state === 'dash' || m.dash) && dist2(m.x, m.y, P.x, P.y) < 46 * 46) return true; }
    else if (m.type === 'proj' && m.owner === 'm' && dist2(m.x, m.y, P.x, P.y - 8) < 42 * 42 && (P.x - m.x) * m.vx + (P.y - 8 - m.y) * m.vy > 0) return true; }
  for (const f of G.fx) if (f.type === 'tele' && f.enemy !== false && f.cb && f.dur - f.t < 0.4) { const dx = P.x - f.x, dy = P.y - f.y; if (f.shape === 'line') { const l = dx * Math.cos(f.ang) + dy * Math.sin(f.ang); if (l > -8 && l < (f.len || 100) && Math.abs(-dx * Math.sin(f.ang) + dy * Math.cos(f.ang)) < (f.w || 16) + 4) return true; } else if (dx * dx + dy * dy < (f.r + 4) ** 2) return true; }
  return false; }
function cmGhost(P) { const A = P.atlas; if (!A) return null; try { const c = CM.gh || (CM.gh = document.createElement('canvas')); c.width = A.fw * 2; c.height = A.fh * 2; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; const a = A.idx[P.anim] === undefined ? 'idle' : P.anim; atlasBlit(g, A, A.idx[a] + Math.min(P.af, animN(P, a) - 1), DIRI[P.dir] || 0, 0, 0, c.width, c.height); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(58,24,104,.8)'; g.fillRect(0, 0, c.width, c.height); return { c, w: A.fw, h: A.fh, ax: A.ax, ay: A.ay }; } catch (e) { return null; } }
function cmShadow() { const P = G.P; if (G.t < CM.shCd || CM.shT > G.t) return; const pv = typeof pvpActive === 'function' && pvpActive(); CM.shT = G.t + ASB.dur; CM.shCd = G.t + (pv ? ASB.cdPvp : ASB.cd); CM.rollT = -9; P.ifr = Math.max(P.ifr || 0, pv ? 0.45 : ASB.ifr); if (!pv) P.dashCd = Math.min(P.dashCd || 0, 0.3); cmCount('sombra');
  floatText(P.x, P.y - 48, L2('¡SOMBRA!', 'SHADOW!'), '#d0a0ff', true); sfx('blink'); vibrate(15); cmShow(P.x, P.y, 20, '#8a4ad8', '#2a1248');
  const g = cmGhost(P), x0 = P.x, y0 = P.y; addFx({ type: 'custom', x: x0, y: y0, dur: 0.75, draw: (f, sx, sy, k) => { if (g) { ctx.globalAlpha = 0.75 * (1 - k); ctx.drawImage(g.c, Math.round(sx - g.ax), Math.round(sy - g.ay), g.w, g.h); ctx.globalAlpha = 1; } const n = OPT.on ? 2 : 4; for (let i = 0; i < n; i++) cmDraw('humo', sx + Math.cos(i * 1.7 + 0.5) * (6 + 16 * k), sy - 12 + Math.sin(i * 2.3) * 10 - 14 * k, 0.6 + 0.5 * k, 0.8 * (1 - k)); } }); }
hookAround('dodgeRoll', (next, ...a) => { const P = G.P, t0 = P && P.dashCd > 0; const r = next(...a); if (t0 || !(P && P.dashCd > 0) || !cmOn('asesino')) return r; CM.rollT = G.t; if (cmThreat()) cmShadow(); return r; });
hookBefore('hurtPlayer', () => { const P = G.P; if (G.t - CM.rollT > ASB.win || !P || !(P.ifr > 0) || !cmOn('asesino')) return; cmShadow(); });
function cmShadowHit(x, y) { CM.shT = 0; cmCount('sombraHit'); const an = Math.atan2(y - G.P.y, x - G.P.x); addFx({ type: 'custom', x, y: y - 12, dur: 0.32, draw: (f, sx, sy, k) => { for (const s of [-1, 1]) { ctx.save(); ctx.translate(sx, sy); ctx.rotate(an + s * (1.1 - k * 1.6)); ctx.scale(1, s); cmDraw('tajo', 0, 0, 0.9 + 0.25 * k, 1 - k * k); ctx.restore(); } } }); cmShow(x, y, 16, '#a060f0', '#2a1248'); }
hookAround('hitMob', (next, m, base, src, ...a) => { if (!(CM.shT > G.t) || !(base > 0) || !m || m.dying || !cmOn('asesino') || !cmMine(src)) return next(m, base, src, ...a); cmShadowHit(m.x, m.y); return next(m, base * ASB.mul, Object.assign({}, src, { critB: ((src && src.critB) || 0) + 100 }), ...a); });
hookAfter('drawEnt', (r, e, cx, cy) => { if (e !== G.P || !(CM.shT > G.t) || !cmOn('asesino')) return; const x = e.x - cx, y = e.y - cy; for (let i = 0; i < 3; i++) { const k = (G.t * 1.4 + i / 3) % 1; cmDraw('humo', x + Math.sin(i * 2.1 + G.t * 3) * 9, y - 4 - k * 26, 0.35 + 0.3 * (1 - k), 0.65 * (1 - k)); } });

// ---------- MAGO: círculo arcano ----------
const MGB = { orbs: 4, keep: 15, still: 0.55, r: 40, away: 2.2, mul: 2.2, area: 56, cd: 5, red: 0.12, redPvp: 0.08 };
const cmInCirc = () => { const c = CM.circ, P = G.P; if (!c || c.map !== P.map) return false; const dx = P.x - c.x, dy = (P.y - c.y) / 0.6; return dx * dx + dy * dy < MGB.r * MGB.r; };
function cmCircDraw(f, sx, sy) { const c = CM.circ; if (!c || c.f !== f) { f.dur = f.t; return; } f.dur = f.t + 1; const k = Math.min(1, (G.t - c.t0) / 0.3), ine = c.in, pu = 0.88 + 0.12 * Math.sin(G.t * 4); cmDraw('circulo', sx, sy, 0.5 + 0.5 * k, (ine ? pu : 0.4) * k);
  for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * 2.0944, rn = c.ru[i], bob = rn ? Math.sin(G.t * 5 + i) * 1.5 - 4 : 0; cmDraw(rn ? 'runa_' + rn : 'runa_off', sx + Math.cos(a) * 41 * k, sy + Math.sin(a) * 41 * 0.6 * k - 5 + bob, 1, (rn ? 1 : 0.75) * k); } }
const cmElem = s => { const e = s.eff || {}, t = String(e.art || '') + (e.fire || e.burn ? 'fire' : ''); return /fire|meteor/.test(t) ? 'fuego' : /ice/.test(t) || e.freeze ? 'hielo' : 'arcano'; };
function cmRune(el) { const c = CM.circ; if (!c || !cmInCirc() || G.t < CM.cirCd || c.ru.length >= 3) return; c.ru.push(el); CM.ruT = G.t + MGB.keep; CM.orb = 0; cmCount('runa'); sfx('note'); if (c.ru.length < 3) return;
  CM.cirCd = G.t + MGB.cd; const P = G.P, cnt = {}; for (const e of c.ru) cnt[e] = (cnt[e] || 0) + 1; const E_ = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0], from = [0, 1, 2].map(i => [c.x + Math.cos(-Math.PI / 2 + i * 2.0944) * 41, c.y + Math.sin(-Math.PI / 2 + i * 2.0944) * 25 - 8]);
  delayAct(0.35, () => { c.ru.length = 0; const t = nearestMob(P.x, P.y, 190), r = cmRival(190), o = r && (!t || dist2(r.x, r.y, P.x, P.y) < dist2(t.x, t.y, P.x, P.y)) ? r : t, V = DIRV[P.dir] || [0, 1], x = o ? o.x : P.x + V[0] * 60, y = o ? o.y : P.y + V[1] * 45;
    addFx({ type: 'custom', x, y, dur: 0.3, draw: (f, sx, sy, k) => { for (let i = 0; i < 3; i++) { const q = k * k, px = from[i][0] + (x - from[i][0]) * q - G.cam.x, py = from[i][1] + (y - 12 - from[i][1]) * q - G.cam.y - Math.sin(k * Math.PI) * 26; cmDraw('runa_' + E_, px, py, 1.1, 1); } } });
    delayAct(0.3, () => { cmCount('estallo'); const dm = P.S.atk * MGB.mul * (1 + (P.S.skillP || 0) / 100); hitCircle(x, y, MGB.area, dm, Object.assign({ cm: 1, noLearn: 1 }, E_ === 'fuego' ? { burn: 1, fire: 1 } : E_ === 'hielo' ? { freeze: 0.8 } : { stun: 0.5 }));
      addFx({ type: 'custom', x, y, dur: 0.5, light: 90, draw: (f, sx, sy, k) => { cmDraw('estallo_' + E_, sx, sy - 12, 0.4 + 1.15 * Math.sqrt(k), 1 - k * k); if (k < 0.5) cmDraw('estallo_' + E_, sx, sy - 12, 0.25 + 0.6 * k, 1); } });
      cmShow(x, y, MGB.area, E_ === 'fuego' ? '#ff7a2a' : E_ === 'hielo' ? '#6ad0ff' : '#a878ff', '#ffffff'); G.shake = Math.max(G.shake, 6); sfx(E_ === 'hielo' ? 'ice' : 'boom'); }); }); }
hookAround('useSkill', (next, slot, ...a) => { const P = G.P, id = P && P.slots && P.slots[slot], s = id && SK[id], c0 = id ? P.cds[id] || 0 : 0; const r = next(slot, ...a); if (s && s.eff && s.eff.k !== 'blink' && CM.circ && cmOn('mago') && (P.cds[id] || 0) > c0 + 0.01) cmRune(cmElem(s)); return r; });
{ let r0 = 0; hookBefore('castRune', () => { r0 = runeCdT; }); hookAfter('castRune', () => { const P = G.P; if (CM.circ && cmOn('mago') && runeCdT > r0 + 0.01) cmRune(/fuego/.test(P.runeSpell) ? 'fuego' : /hielo/.test(P.runeSpell) ? 'hielo' : 'arcano'); }); }
// cada 4 golpes normales de báculo acertados desde el círculo también encienden una runa
function cmOrb() { if (CM.circ && G.t >= CM.cirCd && cmInCirc() && ++CM.orb >= MGB.orbs) cmRune('arcano'); }
hookAfter('hitMob', (d, m, base, src) => { if (d > 0 && src && src.type === 'proj' && src.owner === 'p' && G.P.lastAtk === 'basic' && cmMine(src) && cmOn('mago')) cmOrb(); });
hookAround('hurtPlayer', (next, base, src, ...a) => next(CM.circ && base > 0 && cmOn('mago') && cmInCirc() ? base * (1 - (src && src.pvp ? MGB.redPvp : MGB.red)) : base, src, ...a));
function cmMagoTick(dt) { const P = G.P, c = CM.circ, fight = G.t - (P.combatT || -99) < 5; if (!cmOn('mago')) { CM.circ = null; return; }
  const mv = Math.abs(P.x - CM.px0) + Math.abs(P.y - CM.py0) > 0.35; CM.px0 = P.x; CM.py0 = P.y; CM.still = mv || P.job || P.riding || P.fishing ? 0 : CM.still + dt;
  if (c) { c.in = cmInCirc(); c.out = c.in ? 0 : c.out + dt; if (c.out > MGB.away || (!c.in && CM.still > MGB.still) || !fight || c.map !== P.map) CM.circ = null; else return; }
  if (!fight || CM.still < MGB.still || !(nearestMob(P.x, P.y, 200) || cmRival(200))) return;
  const f = { type: 'custom', ground: true, x: P.x, y: P.y, dur: 1, draw: cmCircDraw }; CM.circ = { x: P.x, y: P.y, map: P.map, t0: G.t, ru: CM.ru && CM.ruT > G.t ? CM.ru : [], out: 0, in: true, f }; CM.ru = CM.circ.ru; addFx(f); cmCount('circulo'); sfx('cast'); }

// ---------- ARQUERO: punto débil ----------
const AQB = { extra: 0.7, cap: 1.6, wait: 2.2, move: 7, ang: 0.95, far: 230 };
const CM_Q = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
const cmQuad = (x, y) => { const a = Math.atan2(y, x); return Math.abs(a) < 0.785 ? 0 : Math.abs(a) > 2.356 ? 2 : a > 0 ? 1 : 3; };
const cmAtSpot = (P, w) => Math.abs(angDiff(Math.atan2(P.y - w.m.y, P.x - w.m.x), CM_Q[w.q])) < AQB.ang;
const cmWkLive = w => w && w.m && (!w.rv || cmPv() && w.m.pvp && G.remote.get(w.m.id) === w.m) && !w.m.dying && !w.m.dead && !w.m.dn && !w.m.remove && w.m.map === G.P.map && dist2(w.m.x, w.m.y, G.P.x, G.P.y) < AQB.far * AQB.far;
function cmWeakSet(m) { const P = G.P, q = cmQuad(P.x - m.x, P.y - m.y); CM.wk = { m, q: (q + (Math.random() < 0.5 ? 1 : 3)) % 4, t: G.t, rv: !m.def }; }
function cmArqTick() { const P = G.P; if (!cmOn('arquero')) { CM.wk = null; return; } const w = CM.wk; if (w) { if (!cmWkLive(w)) CM.wk = null; else if (!w.rv && P.target !== w.m && P.target && P.target.type === 'mob' && !P.target.dying && (P.target.boss || P.target.elite)) CM.wk = null; else if (G.t - w.t > AQB.move) cmWeakSet(w.m); return; }
  if (G.t < CM.wkNx || G.t - (P.combatT || -99) > 4) return; const r = cmRival(180); if (r) return cmWeakSet(r);
  const m = P.target; if (!m || m.type !== 'mob' || m.dying || m.remove || m.invuln || m.ghost || m.map !== P.map || dist2(m.x, m.y, P.x, P.y) > AQB.far * AQB.far) return; if (m.boss || m.elite || m.hp > P.S.atk * 3) cmWeakSet(m); }
function cmWeakHit(w) { const P = G.P, a = CM_Q[w.q], x = w.m.x + Math.cos(a) * 14, y = w.m.y + Math.sin(a) * 9 - 14; CM.wk = null; CM.wkNx = G.t + AQB.wait; cmCount('debil'); floatText(w.m.x, w.m.y - 48, L2('¡PUNTO DÉBIL!', 'WEAK SPOT!'), '#ffd23a', true);
  addFx({ type: 'custom', x, y, dur: 0.35, draw: (f, sx, sy, k) => { ctx.save(); ctx.translate(sx, sy); ctx.rotate(a + k * 0.5); cmDraw('golpe', 0, 0, 0.6 + 0.8 * k, 1 - k * k); ctx.restore(); } }); cmShow(x, y + 10, 18, '#ffc030', '#fff0a0'); G.hitstop = Math.max(G.hitstop, 0.05); }
hookAround('hitMob', (next, m, base, src, ...a) => { const w = CM.wk; if (!w || w.m !== m || !(base > 0) || m.dying || !cmOn('arquero') || !cmMine(src) || !cmAtSpot(G.P, w)) return next(m, base, src, ...a); cmWeakHit(w); return next(m, base + Math.min(base * AQB.extra, G.P.S.atk * AQB.cap), Object.assign({}, src, { critB: ((src && src.critB) || 0) + 100 }), ...a); });
WORLD_DRAW.push((cx, cy) => { const P = G.P; if (!P) return;
  if (CM.wk && P.cls === 'arquero' && cmWkLive(CM.wk)) { const w = CM.wk, a = CM_Q[w.q], R = (w.m.rad || 8) + 15, x = w.m.x - cx + Math.cos(a) * R, y = w.m.y - cy + Math.sin(a) * R * 0.75 - 10, at = cmAtSpot(P, w), k = Math.min(1, (G.t - w.t) / 0.25); ctx.strokeStyle = at ? 'rgba(255,225,110,.95)' : 'rgba(255,205,70,.5)'; ctx.lineWidth = at ? 2.5 : 1.5; ctx.beginPath(); ctx.ellipse(w.m.x - cx, w.m.y - cy - 2, R - 1, (R - 1) * 0.6, 0, a - 0.75, a + 0.75); ctx.stroke(); cmDraw('marca', x, y + Math.sin(G.t * 4) * 1.2, (at ? 1.12 + 0.08 * Math.sin(G.t * 14) : 0.92) * (2 - k), k); }
  if (P.cls !== 'pez' || !CM.bl.length && !CM.pb.size) return; const one = (m, b) => { if (b.n < 1 || b.t < G.t) return; const y = m.y - cy - (m.hgt || 32) - (m.boss ? 24 : 17), x = m.x - cx, full = b.n >= PZB.max && G.t >= CM.devCd; for (let i = 0; i < PZB.max; i++) { const on = i < b.n, pop = on && i === b.n - 1 && G.t - (b.pop || 0) < 0.15 ? 1.45 : 1; cmDraw(on ? 'gota' : 'gota0', x + (i - 2) * 7.5, y + (full ? Math.sin(G.t * 10 + i) * 1.4 : 0), pop, on ? 1 : 0.6); } };
  for (const m of CM.bl) if (!m.dying && m.map === P.map) one(m, m._cb); for (const [r, b] of CM.pb) if (r.map === P.map) one(r, b); });

// ---------- duelos entre jugadores ----------
hookAround('pvpHit', (next, r, dmg, ...a) => { const P = G.P; if (!P || !r || !(dmg > 0)) return next(r, dmg, ...a); if ((PVP.lastHit.get(r.id) || 0) > G.t - 0.22) return next(r, dmg, ...a);   // el juego ignora este golpe: no gasta nada
  if (CM.pm) { if (CM.pm.t < G.t) CM.pm = null; else if (CM.pm.r === r) dmg *= 1 + CM.pm.p * 0.4 / 100; }
  if (cmOn('pez')) dmg *= 1 + 0.02 * cmBlood(r, true).n;
  else if (CM.shT > G.t && cmOn('asesino')) { cmShadowHit(r.x, r.y); dmg *= ASB.mul; }
  else if (CM.wk && CM.wk.m === r && cmOn('arquero') && cmAtSpot(P, CM.wk)) { cmWeakHit(CM.wk); dmg += Math.min(dmg * AQB.extra, P.S.atk * AQB.cap); }
  else if (P.lastAtk === 'basic' && cmOn('mago')) cmOrb();
  return next(r, dmg * cmPvpK(P.cls, P.lv), ...a); });

// ---------- reloj, aviso de la primera vez y botones ----------
let _cmT = 0;
V33_TICKS.push(dt => { const P = G.P; if (!P || titleMode || !CM_CLS[P.cls] || P.lv < CM_LV) return; dt = dt || 0.016; if (P.cls === 'pez') cmPezTick(dt); else if (P.cls === 'mago') cmMagoTick(dt); else if (P.cls === 'arquero') cmArqTick();
  _cmT += dt; if (_cmT < 0.15) return; _cmT = 0; cmWarm(); if (P.target && P.target.cmpv && !cmPv()) P.target = null;
  const b = P.cls === 'pez' ? $('#bAtk') : P.cls === 'asesino' ? $('#bDash') : null, on = P.cls === 'pez' ? !!cmDevTarget() : P.cls === 'asesino' && G.t >= CM.shCd && G.t - (P.combatT || -99) < 4; if (b && CM.dev !== on) { CM.dev = on; b.classList.toggle(P.cls === 'pez' ? 'cmDev' : 'cmSom', on); }
  if (!P.cmSeen && G.t - (P.combatT || -99) < 2) { P.cmSeen = 1; const N = CM_N[P.cls]; banner('✦ ' + N[0], N[1]); sfx('quest'); markDirty(); } });
{ const st = document.createElement('style'); st.textContent = '#hud #acts #bAtk.cmDev{box-shadow:0 0 0 3px #ff5a6a,0 0 16px 4px #d8283a!important}#hud #acts #bDash.cmSom{box-shadow:0 0 0 2px #c08aff,0 0 10px 2px #7a3ac8!important}'; document.head.appendChild(st); }
hookAfter('renderChar', (r, B) => { try { const P = G.P, N = CM_N[P.cls]; if (!N) return; const st = (B || document).querySelector('.stats'); if (!st || st.parentNode.querySelector('.cmst')) return; st.insertAdjacentHTML('afterend', `<p class="hint cmst"><b style="color:${N[2]}">✦ ${esc(N[0])}</b>${P.lv < CM_LV ? ' 🔒 ' + L2('nivel ', 'level ') + CM_LV : ''} · ${esc(N[1])}</p>`); } catch (e) { } });
for (const c in CM_CLS) if (CLASSES[c]) CLASSES[c].desc = CLASSES[c].desc + ' ✦ ' + CM_N[c][0] + ': ' + CM_N[c][1];
if (typeof GSIS !== 'undefined') GSIS.unshift(['clases860', '✦ ' + L2('La mecánica de tu clase', 'Your class mechanic'), () => ['pez', 'asesino', 'mago', 'arquero'].map(c => CLASSES[c].n + ' · ' + CM_N[c][0] + ': ' + CM_N[c][1]).concat([
  L2('Se aprende a nivel 10 y funciona contra monstruos, jefes y otros jugadores.', 'It is learned at level 10 and works against monsters, bosses and other players.'), L2('En los duelos, ⚔ y las habilidades de clase apuntan solas al rival.', 'In duels, ⚔ and class skills aim at your rival by themselves.')]), () => null]);
