// ================= v7.57: BELLEZA DE LA CASA, CONCURSO SEMANAL Y PRODUCTOS DE MÁQUINA =================
// - Puntos de belleza: muebles construidos, muebles de la tienda, suelo y modelo de casa. Premios por nivel y un pequeño regalo diario al entrar.
// - Concurso semanal de casas (sin servidor): cada semana un tema; compites con cinco vecinos del pueblo.
// - Los productos de las máquinas (vino, conservas, queso...) cuentan como productos de oficio: tienda de casa, caravana y un pedido diario del gremio.

// ---------- productos de máquina en la economía ----------
for (const id of ['ala_vino', 'ala_zumo', 'ala_nectar', 'ala_hidromiel', 'ala_conserva', 'ala_salsa', 'ala_crema', 'ala_masa']) if (ITEMS[id]) ITEMS[id].ofjob = 'agricultura';
const MQ5 = ['ala_vino', 'ala_zumo', 'ala_nectar', 'ala_hidromiel', 'ala_conserva', 'ala_salsa', 'ala_crema', 'ala_masa', 'ig_queso'];
function mq5Has() { const P = G.P; return !!(P && (P.ala5 || Object.values(P.homes || {}).some(c => c && c.model > 0))); }
hookAfter('ofOrderList', (out, tk) => { try { if (!Array.isArray(out) || !mq5Has()) return; const day = calDay(), R = ofSeed(tk + ':' + day + ':mq5:' + (G.P.name || ''));
  const ok = MQ5.filter(id => ITEMS[id]); if (!ok.length) return; const id = ok[Math.floor(R() * ok.length)], n = 1 + Math.floor(R() * 3), I = ITEMS[id];
  out.push({ k: tk + day + ':mq5', job: 'agricultura', id, n, gold: Math.round((I.price || 500) * n * 1.7 + 300), xp: 90 * n, gift: false }); return out; } catch (e) { errOnce('mq5', e); } });

// ---------- puntos de belleza ----------
const BEL5_W = { mueble: 4, deco: 3, granja: 2 };
const BEL5_T = [[40, L2('Acogedora', 'Cosy'), 2000, 150], [120, L2('Bonita', 'Pretty'), 6000, 400], [300, L2('Preciosa', 'Lovely'), 15000, 900], [700, L2('Palacio', 'Palace'), 40000, 2000], [1500, L2('Leyenda del barrio', 'Neighbourhood legend'), 100000, 4000]];
function bel5Base() { const P = G.P; if (!P || !P.inside) return null; const a = typeof ala5Base === 'function' && ala5Base(P.inside); const b = a || homeBaseOf(P.inside); return b && b !== 'visita' && homeCfg(b) ? b : null; }
function bel5Score(base) { const P = G.P, cfg = homeCfg(base), cat = { mueble: 0, deco: 0, granja: 0, suelo: 0 }, kinds = new Set(); let s = 0; if (!cfg) return { s: 0, cat, kinds: 0 };
  for (const r of P.builds || []) { if (!Array.isArray(r)) continue; const m = r[0]; if (!(homeBaseOf(m) === base || (typeof ala5Base === 'function' && ala5Base(m) === base))) continue;
    const b = BK[r[4]]; if (!b || b.wall || b.fence || !(b.cat in cat)) continue; cat[b.cat]++;
    if (b.cat === 'suelo') { s += 1; continue; } kinds.add(r[4]); const cost = (b.cost || []).reduce((a, q) => a + (q[1] | 0), 0); s += BEL5_W[b.cat] + Math.min(6, cost >> 1); }
  for (const k in cfg.f || {}) { const f = FURN_CAT[cfg.f[k]]; if (!f) continue; s += 3 + Math.min(6, Math.round((f.price || 0) / 500)); kinds.add('f:' + cfg.f[k]); }
  if (cfg.floor) s += 5; if (cfg.lv >= 2) s += 10; s += (cfg.model | 0) * 15; s += kinds.size * 3;
  return { s, cat, kinds: kinds.size }; }
function bel5Tier(s) { let t = -1; BEL5_T.forEach((q, i) => { if (s >= q[0]) t = i; }); return t; }
// regalo diario al entrar en casa
hookAfter('setMap', (r, M) => { try { const P = G.P; if (!P || !M || !(M.home || M.ala5)) return; const base = bel5Base(); if (!base) return; const t = bel5Tier(bel5Score(base).s); if (t < 0) return;
  P.bel5 = P.bel5 || {}; const d = calDay(); if (P.bel5.day === d) return; P.bel5.day = d; const g = BEL5_T[t][3]; P.gold += g; markDirty(true);
  setTimeout(() => toast('🏡 ' + L2('Tu casa', 'Your house') + ' «' + BEL5_T[t][1] + '»: +' + fmt(g) + ' ' + L2('de oro por descansar en ella', 'gold for resting in it'), 'quest', 4), 900); } catch (e) { errOnce('bel5d', e); } });

// ---------- concurso semanal ----------
const BEL5_TEMA = [['mueble', L2('Muebles', 'Furniture'), 26], ['deco', L2('Decoración', 'Decoration'), 34], ['var', L2('Variedad (piezas distintas)', 'Variety (different pieces)'), 30], ['granja', L2('Granja en casa', 'Home farm'), 10], ['suelo', L2('Suelos bonitos', 'Pretty floors'), 70], ['total', L2('Belleza total', 'Total beauty'), 420]];
const BEL5_VEC = ['Rosa', 'Tomás', 'Lucía', 'Andrés', 'Carmen', 'Diego', 'Elena', 'Hugo', 'Valeria', 'Mateo', 'Paula', 'Bruno'];
const bel5Week = () => Math.floor((Date.now() / 86400000 + 3) / 7);
function bel5Contest(base) { const w = bel5Week(), R = ofSeed('bel5:' + w + ':' + base), T = BEL5_TEMA[w % BEL5_TEMA.length], S = bel5Score(base);
  const me = T[0] === 'var' ? S.kinds : T[0] === 'total' ? S.s : S.cat[T[0]] || 0;
  const names = BEL5_VEC.slice().sort(() => R() - 0.5).slice(0, 5), mult = [0.25, 0.45, 0.65, 0.85, 1.05];
  const rows = names.map((n, i) => ({ n, v: Math.max(1, Math.round(T[2] * mult[i] * (0.85 + R() * 0.3))) }));
  rows.push({ n: L2('Tú', 'You'), v: me, me: 1 }); rows.sort((a, b) => b.v - a.v || (a.me ? -1 : b.me ? 1 : 0));
  return { w, T, rows, rank: rows.findIndex(r => r.me) + 1 }; }
function bel5Prize(rank) { const P = G.P; return rank > 3 ? 0 : Math.round([8000, 4000, 2000][rank - 1] * (1 + (P.lv || 1) / 200)); }

// ---------- ventana ----------
function bel5Open() { const P = G.P, base = bel5Base(); if (!base) return toast(L2('Entra en tu casa para verlo.', 'Go into your house to see it.'), 'info');
  const S = bel5Score(base), t = bel5Tier(S.s), nx = BEL5_T[t + 1], C = bel5Contest(base), B = P.bel5 = P.bel5 || {}; B.got = B.got || {};
  const won = B.cw === C.w, pr = bel5Prize(C.rank);
  openModal(`<div class="frame"><h3>🏆 ${L2('Belleza de la casa', 'House beauty')}</h3>
    <p class="hint">${L2('Cada mueble, suelo y mejora suma puntos. Cuantas más piezas distintas, mejor. Una casa bonita te da oro cada día al entrar.', 'Every piece of furniture, floor and upgrade adds points. The more different pieces, the better. A pretty house gives you gold every day when you come in.')}</p>
    <div class="gsrc"><span><b>✨ ${fmt(S.s)} ${L2('puntos', 'points')}</b>${t >= 0 ? ' · «' + esc(BEL5_T[t][1]) + '»' : ''}<br><small>${L2('Muebles', 'Furniture')} ${S.cat.mueble} · ${L2('Decoración', 'Decoration')} ${S.cat.deco} · ${L2('Granja', 'Farm')} ${S.cat.granja} · ${L2('Suelos', 'Floors')} ${S.cat.suelo} · ${L2('Distintas', 'Different')} ${S.kinds}</small>${nx ? `<br><small>${L2('Siguiente', 'Next')}: «${esc(nx[1])}» ${L2('con', 'at')} ${fmt(nx[0])}</small>` : ''}</span></div>
    <h4>🎁 ${L2('Premios por nivel', 'Level rewards')}</h4>
    ${BEL5_T.map((q, i) => `<div class="gsrc"><span><b>${esc(q[1])}</b> · ${fmt(q[0])} ${L2('puntos', 'points')}<br><small>${fmt(q[2])} ${L2('de oro', 'gold')} · ${L2('cada día', 'daily')} +${fmt(q[3])}</small></span>${B.got[i] ? '<b>✓</b>' : S.s >= q[0] ? `<button class="btn sm gold" data-b5t="${i}">${L2('Cobrar', 'Claim')}</button>` : `<small>${L2('Faltan', 'Need')} ${fmt(q[0] - S.s)}</small>`}</div>`).join('')}
    <h4>🏅 ${L2('Concurso de casas de la semana', 'House contest of the week')}: ${esc(C.T[1])}</h4>
    <p class="hint">${L2('Los vecinos también decoran. Termina entre los tres primeros y cobra el premio una vez por semana. El tema cambia cada semana.', 'The neighbours decorate too. Finish in the top three and claim the prize once a week. The theme changes every week.')}</p>
    ${C.rows.map((r, i) => `<div class="gsrc"><span>${['🥇', '🥈', '🥉'][i] || (i + 1) + '.'} ${r.me ? '<b>' + esc(r.n) + '</b>' : esc(r.n)}</span><b>${fmt(r.v)}</b></div>`).join('')}
    <div class="row">${won ? `<b>✓ ${L2('Premio de esta semana cobrado', 'This week\'s prize claimed')}</b>` : `<button class="btn gold" id="b5c" ${pr ? '' : 'disabled'}>${pr ? L2('Cobrar premio', 'Claim prize') + ' · ' + fmt(pr) : L2('Aún no estás en el podio', 'Not on the podium yet')}</button>`}<button class="btn" id="mclose">${L2('Cerrar', 'Close')}</button></div></div>`);
  $('#mclose').onclick = closeModal;
  $$('#modal [data-b5t]').forEach(b => b.onclick = () => { const i = +b.dataset.b5t, q = BEL5_T[i]; if (B.got[i] || bel5Score(base).s < q[0]) return; B.got[i] = 1; P.gold += q[2]; sfx('quest'); banner('🏡 ' + q[1], '+' + fmt(q[2]) + ' ' + L2('de oro', 'gold')); markDirty(true); bel5Open(); });
  const cb = $('#b5c'); if (cb) cb.onclick = () => { const C2 = bel5Contest(base), p = bel5Prize(C2.rank); if (!p || B.cw === C2.w) return; B.cw = C2.w; P.gold += p; sfx('level'); banner('🏅 ' + L2('Concurso de casas', 'House contest'), ['🥇', '🥈', '🥉'][C2.rank - 1] + ' +' + fmt(p) + ' ' + L2('de oro', 'gold')); markDirty(true); bel5Open(); }; }
XACT.bel5 = [() => { const b = bel5Base(); return '🏆 ' + L2('Belleza de la casa', 'House beauty') + (b ? ' · ' + fmt(bel5Score(b).s) : ''); }, 'board', () => bel5Open()];
XSPR.bel5_copa = () => { const [c, g] = XC(12, 16); g.fillStyle = '#6a4a2a'; g.fillRect(2, 11, 8, 4); g.fillStyle = '#8a6a3a'; g.fillRect(3, 12, 6, 2); g.fillStyle = '#c8a020'; g.fillRect(5, 8, 2, 3); g.fillRect(3, 2, 6, 6); g.fillRect(1, 3, 2, 3); g.fillRect(9, 3, 2, 3); g.fillStyle = '#ffe070'; g.fillRect(4, 3, 2, 3); g.fillStyle = '#3a2a10'; g.fillRect(4, 1, 4, 1); return { c, ax: 6, ay: 15 }; };
hookAfter('newHomeMap', (M, id, upper) => { if (!M || upper || !M.bnew) return; const base = homeBaseOf(id); if (base === 'visita' || !homeCfg(base)) return; putNear(M, 'bel5_copa', 4, 16, [[0, 0]], { xact: 'bel5' }); return M; });
