// ================= MENUS (panel with tabs) =================
let panelTab = 'char', invSel = -1, invFilter = 'all', skSel = null, qSel = null, eqSel = null;
const TABS = [['char', 'Personaje', ['sword', 3]], ['inv', 'Inventario', ['bag']], ['skills', 'Habilidades', ['star', '#ffd040']], ['jobs', 'Oficios', ['anvil']], ['quest', 'Misiones', ['book']], ['map', 'Mapa', ['map']], ['wardrobe', 'Armario', ['hanger']], ['best', 'Enciclopedia', ['paw']], ['rel', 'Relaciones', ['heart', '#ff5a8a']], ['pass', 'Pase', ['star', '#ff8ab0']], ['pets', 'Mascotas', ['paw']], ['souls', 'Almas', ['soul', '#5ab0ff']], ['world', 'Mundo', ['flag']], ['opts', 'Ajustes', ['gear']]];
function openPanel(tab) { if (!G.P || G.P.dead) return; closeDialog(); panelTab = tab || panelTab; $('#panel').hidden = false; G.paused = true; renderPanel(); sfx('ui'); }
function closePanel() { $('#panel').hidden = true; G.paused = !$('#modal').hidden || !$('#dialog').hidden; sfx('ui'); }
function renderPanel() {
  if (panelTab === 'souls' && G.P.cls !== 'invocador') panelTab = 'char';
  $('#ptabs').innerHTML = TABS.filter(t => t[0] !== 'souls' || G.P.cls === 'invocador').map(([k, n, ic]) => `<button class="tab ${k === panelTab ? 'on' : ''}" data-t="${k}">${iconHTML(ic, 18)}<span>${n}</span>${k === 'skills' && G.P.spts ? '<b class="dot"></b>' : ''}${k === 'char' && G.P.apts ? '<b class="dot"></b>' : ''}</button>`).join('');
  $$('#ptabs .tab').forEach(b => b.onclick = () => { panelTab = b.dataset.t; renderPanel(); sfx('ui'); });
  const B = $('#pbody'); B.scrollTop = 0;
  ({ char: renderChar, inv: renderInv, skills: renderSkills, jobs: renderJobs, quest: renderQuests, map: renderMap, wardrobe: renderWardrobe, best: renderEncyclo, rel: renderRel, pass: renderPass, pets: renderPets, souls: renderSoulsTab, world: renderWorldTab, opts: renderOpts })[panelTab](B);
}
function statLine(k, v) { return `<div class="st"><span>${k}</span><b>${v}</b></div>`; }
function itemStatsHTML(it) {
  const L = []; if (it.atk) L.push(['Ataque', '+' + it.atk]); if (it.def) L.push(['Defensa', '+' + it.def]); if (it.hpB) L.push(['Vida', '+' + it.hpB]); if (it.mpB) L.push(['Maná', '+' + it.mpB]); if (it.crit) L.push(['Crítico', '+' + it.crit + '%']); if (it.spdB) L.push(['Velocidad', '+' + it.spdB]);
  if (it.heal) L.push(['Cura', fmt(Math.min(it.heal, 99999)) + (it.heal > 9999 ? ' (total)' : '')]); if (it.mana) L.push(['Maná', '+' + fmt(Math.min(it.mana, 99999))]); if (it.food) L.push(['Comida', '+' + it.food + '% ataque, 3 min']); if (it.power) L.push(['Potencia', it.power]);
  return L.map(([a, b]) => statLine(a, b)).join('') + weaponDescHTML(it);
}
function typeName(it) { switch (it.t) { case 'weapon': return 'Arma' + (it.cls ? ' · ' + CLASSES[it.cls].n : ''); case 'armor': return { head: 'Casco', body: 'Armadura', legs: 'Grebas', feet: 'Botas' }[it.slot]; case 'acc': return it.slot === 'neck' ? 'Amuleto' : 'Anillo'; case 'cos': return 'Cosmético · ' + ({ head: 'Cabeza', body: 'Torso', legs: 'Piernas', feet: 'Pies', back: 'Espalda' }[COSM[it.cos].slot]) + ((G.P.wardrobe || []).includes(it.cos) ? ' · ya lo tienes' : ''); case 'tool': return 'Herramienta · ' + JOBS[it.tool].n; case 'mat': return it.fish ? 'Pescado' : 'Material'; case 'cons': return 'Consumible'; case 'quest': return 'Objeto de misión'; } return ''; }
// ---------- character ----------
let previewT = 0;
function renderChar(B) {
  const P = G.P, S = P.S, C_ = CLASSES[P.cls];
  const slot = (s, lab) => { const e = P.equip[s]; return `<button class="eq ${eqSel === s ? 'sel' : ''}" data-s="${s}">${e ? iconHTML(ITEMS[e.id].icon, 32) + (e.up ? `<em class="upl">+${e.up}</em>` : '') : '<span class="ph">' + lab + '</span>'}</button>`; };
  const at = (k, n) => `<div class="attr"><span>${n}</span><b>${P.attr[k]}</b>${P.apts ? `<button class="plus" data-a="${k}">+</button>` : ''}</div>`;
  const e = eqSel && P.equip[eqSel] ? ITEMS[P.equip[eqSel].id] : null;
  B.innerHTML = `<div class="charwrap"><div class="frame chL"><div class="eqrow">${slot('head', 'Casco')}${slot('neck', 'Amul.')}</div><div class="eqrow">${slot('weapon', 'Arma')}<canvas id="prev" width="48" height="48"></canvas>${slot('acc', 'Anillo')}</div><div class="eqrow">${slot('body', 'Armad.')}${slot('legs', 'Grebas')}${slot('feet', 'Botas')}</div>
  ${e ? `<div class="eqinfo"><b style="color:${RARC[e.rar || 0]}">${P.equip[eqSel].up ? '+' + P.equip[eqSel].up + ' ' : ''}${esc(e.n)}</b>${itemStatsHTML(e)}<button class="btn" id="uneq">Quitar</button></div>` : '<p class="hint">Toca un espacio para ver tu equipo. Equipa desde el Inventario.</p>'}</div>
  <div class="frame chR"><h2>${esc(P.name)}</h2><p class="sub">${C_.n} · Nivel ${P.lv} · Poder ${fmt(S.power)}</p><div class="xpline"><div class="bar xp big"><i style="width:${P.lv >= MAXLV ? 100 : (100 * P.xp / xpToNext(P.lv)).toFixed(1)}%"></i></div><small>${P.lv >= MAXLV ? 'Nivel máximo' : fmt(P.xp) + ' / ' + fmt(xpToNext(P.lv)) + ' XP'}</small></div>
  <div class="stats">${statLine('Vida', fmt(S.maxhp))}${statLine('Maná', fmt(S.maxmp))}${statLine('Ataque', fmt(S.atk))}${statLine('Defensa', fmt(S.def))}${statLine('Crítico', S.crit.toFixed(1) + '%')}${statLine('Daño crítico', S.critD + '%')}${statLine('Vel. ataque', (1 / S.aspd).toFixed(2) + '/s')}${statLine('Velocidad', Math.round(S.spd))}${S.life ? statLine('Robo de vida', S.life + '%') : ''}${S.dodge ? statLine('Esquiva', S.dodge + '%') : ''}</div>
  <h3>Atributos ${P.apts ? `<span class="pill">${P.apts} puntos</span>` : ''}</h3><div class="attrs">${at('str', 'Fuerza')}${at('int', 'Inteligencia')}${at('dex', 'Destreza')}${at('vit', 'Vitalidad')}</div>
  <p class="hint">${C_.n}: tu atributo principal es <b>${{ str: 'Fuerza', int: 'Inteligencia', dex: 'Destreza' }[C_.main]}</b>. Vitalidad aumenta vida y defensa.</p>
  <div class="goldline">${iconHTML(['coin'], 18)} ${fmt(P.gold)} oro · ${P.stats.kills || 0} enemigos derrotados</div></div></div>`;
  $$('.eq').forEach(b => b.onclick = () => { eqSel = eqSel === b.dataset.s ? null : b.dataset.s; renderPanel(); });
  const u = $('#uneq'); if (u) u.onclick = () => { unequip(eqSel); eqSel = null; renderPanel(); };
  $$('.plus').forEach(b => b.onclick = () => { if (P.apts <= 0) return; P.attr[b.dataset.a]++; P.apts--; calcStats(P); sfx('ui'); renderPanel(); uiDirty.hud = true; });
  previewT = 0; animPreview();
}
function animPreview() { const c = $('#prev'); if (!c) return; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; const A = G.P.atlas; const dir = Math.floor(previewT / 1.6) % 4, f = Math.floor(previewT * 7) % 4; x.clearRect(0, 0, 48, 48); x.drawImage(A.img, (A.idx.walk + f) * A.fw, [0, 1, 3, 2][dir] * A.fh, A.fw, A.fh, (48 - A.fw) / 2, 48 - A.fh, A.fw, A.fh); }
// ---------- inventory ----------
function renderInv(B) {
  const P = G.P; const flt = { all: () => true, eq: it => it.slot || it.t === 'tool', mat: it => it.t === 'mat', cons: it => it.t === 'cons', quest: it => it.t === 'quest' }[invFilter] || (invFilter = 'all', () => true);
  const chips = [['all', 'Todo'], ['eq', 'Equipo'], ['mat', 'Materiales'], ['cons', 'Consumibles'], ['quest', 'Misión']].map(([k, n]) => `<button class="chip ${invFilter === k ? 'on' : ''}" data-f="${k}">${n}</button>`).join('');
  let cells = ''; /* 6.14: con 900 casillas solo se dibujan las ocupadas y dos filas vacías */ const invShow = Math.min(INV_MAX, P.inv.length + 16 - (P.inv.length % 8)); for (let i = 0; i < invShow; i++) { const s = P.inv[i]; if (s && !flt(ITEMS[s.id])) continue; if (!s && invFilter !== 'all') continue; cells += s ? `<button class="slot r${ITEMS[s.id].rar || 0} ${invSel === i ? 'sel' : ''}" data-i="${i}">${iconHTML(ITEMS[s.id].icon, 32)}${s.q > 1 ? `<em>${s.q}</em>` : ''}${s.up ? `<em class="upl">+${s.up}</em>` : ''}${canEquip(s.id) === null && (ITEMS[s.id].slot) && betterThanEquipped(s.id) ? '<b class="up">▲</b>' : ''}</button>` : `<div class="slot empty"></div>`; }
  const s = P.inv[invSel], it = s ? ITEMS[s.id] : null;
  let det = '<p class="hint">Toca un objeto para ver sus detalles.</p>';
  if (it) {
    const why = it.slot ? canEquip(s.id) : null; const req = it.lv ? `<div class="req ${P.lv < it.lv ? 'bad' : ''}">Requiere nivel ${it.lv}</div>` : '';
    det = `<div class="ihead">${iconHTML(it.icon, 48)}<div><b style="color:${RARC[it.rar || 0]}">${s.up ? '+' + s.up + ' ' : ''}${esc(it.n)}</b><small>${typeName(it)}${it.tier && it.t === 'mat' ? ' · Nivel ' + it.tier : ''}</small></div></div>${req}<div class="stats">${itemStatsHTML(it)}</div>${it.slot && P.equip[it.slot] ? `<div class="cmp">Equipado: ${esc(ITEMS[P.equip[it.slot].id].n)}</div>` : ''}
    <div class="row">${it.slot ? `<button class="btn gold" id="iuse" ${why ? 'disabled' : ''}>${why || 'Equipar'}</button>` : it.t === 'cons' ? `<button class="btn gold" id="iuse">Usar</button>${it.heal && !it.food ? `<button class="btn" id="ipot">${P.potion === s.id ? 'Poción rápida ✓' : 'Usar como poción rápida'}</button>` : ''}` : ''}
    ${it.t !== 'quest' ? `<button class="btn danger" id="idrop">${dropConfirm === invSel ? '¿Seguro? Tirar' : 'Tirar'}</button>` : ''}</div><p class="val">${iconHTML(['coin'], 14)} Valor: ${fmt(Math.floor(it.price * 0.4))} oro</p>`;
  }
  B.innerHTML = `<div class="invwrap"><div class="frame invL"><div class="chips">${chips}</div><div class="grid">${cells}</div><div class="goldline">${iconHTML(['coin'], 18)} ${fmt(P.gold)} oro · ${P.inv.length}/${INV_MAX}</div></div><div class="frame invR">${det}</div></div>`;
  $$('.chip[data-f]').forEach(b => b.onclick = () => { invFilter = b.dataset.f; invSel = -1; renderPanel(); });
  $$('.slot[data-i]').forEach(b => b.onclick = () => { invSel = +b.dataset.i; dropConfirm = -1; renderPanel(); sfx('ui'); });
  const u = $('#iuse'); if (u) u.onclick = () => { useItem(invSel); invSel = -1; renderPanel(); };
  const pq = $('#ipot'); if (pq) pq.onclick = () => { P.potion = s.id; toast('Poción rápida: ' + it.n); renderPanel(); uiDirty.hud = true; };
  const d = $('#idrop'); if (d) d.onclick = () => { if (dropConfirm !== invSel) { dropConfirm = invSel; renderPanel(); return; } P.inv.splice(invSel, 1); invSel = -1; dropConfirm = -1; renderPanel(); };
}
let dropConfirm = -1;
function betterThanEquipped(id) { const it = ITEMS[id], cur = G.P.equip[it.slot]; const sc = x => x ? (ITEMS[x].atk || 0) * 2 + (ITEMS[x].def || 0) * 2 + (ITEMS[x].hpB || 0) * 0.2 + (ITEMS[x].crit || 0) * 3 : -1; return sc(id) > sc(cur && cur.id); }
// ---------- skills ----------
function skillDesc(id, r) { const s = SK[id], v = skillVal(id, Math.max(1, r)); return s.d.replace(/\{(\w+)\}/g, (_, k) => v[k] !== undefined ? (+v[k]).toFixed(v[k] % 1 ? 1 : 0) : '?'); }
function renderSkills(B) {
  const P = G.P, br = BR[P.cls], ids = Object.keys(SK).filter(k => SK[k].cls === P.cls);
  if (!ids.includes(skSel)) skSel = null;
  const points = P.spts + (P.spts === 1 ? L2(' punto', ' point') : L2(' puntos', ' points'));
  const col = b => ids.filter(k => SK[k].b === b).sort((a, c) => SK[a].row - SK[c].row).map(k => { const s = SK[k], r = P.skills[k] || 0, can = !canLearn(k); const locked = P.lv < s.req || (s.pre && !P.skills[s.pre]); return `<button class="node ${r ? 'has' : ''} ${locked ? 'locked' : ''} ${skSel === k ? 'sel' : ''} ${can ? 'can' : ''} ${s.type}" data-k="${k}">${iconHTML(s.icon, 28)}<em>${r}/${s.max}</em>${s.type === 'pas' ? '<i class="pas">P</i>' : ''}</button>`; }).join('<div class="link"></div>');
  const slots = P.slots.map((id, i) => `<button class="sslot" data-i="${i}">${id ? iconHTML(SK[id].icon, 24) : '<span>' + (i + 1) + '</span>'}</button>`).join('');
  let det = '<p class="hint">Toca una habilidad para ver sus detalles. Ganas 1 punto por nivel.</p>';
  if (skSel) { const s = SK[skSel], r = P.skills[skSel] || 0, why = canLearn(skSel);
    det = `<div class="ihead">${iconHTML(s.icon, 44)}<div><b>${esc(s.n)}</b><small>${s.type === 'act' ? 'Activa' : 'Pasiva'} · ${br[s.b]} · Rango ${r}/${s.max}</small></div></div>
    <p>${esc(skillDesc(skSel, r || 1))}</p>${r && r < s.max ? `<p class="next">Siguiente rango: ${esc(skillDesc(skSel, r + 1))}</p>` : ''}
    ${s.type === 'act' ? `<div class="stats">${statLine('Maná', s.mp)}${statLine('Recarga', s.cd + ' s')}</div>` : ''}
    <div class="req ${P.lv < s.req ? 'bad' : ''}">Requiere nivel ${s.req}${s.pre ? ' · ' + SK[s.pre].n : ''}</div>
    ${!P.quests.done.q1 && s.req === 1 && s.type === 'act' && !r ? `<p class="hint">${L2('Aprende la habilidad para colocarla en la primera casilla libre.', 'Learn the skill to put it in the first free slot.')}${P.cls === 'invocador' ? ' ' + L2('Derrota al primer Slime Verde del encargo de Mira para capturar un alma que puedas invocar.', 'Defeat the first Green Slime in Mira’s quest to capture a soul you can summon.') : ''}</p>` : ''}
    <div class="row"><button class="btn gold" id="learn" ${why ? 'disabled' : ''}>${why || (r ? 'Mejorar (+1)' : 'Aprender')}</button></div>
    ${s.type === 'act' && r ? `<p class="hint">Equipar en ranura:</p><div class="row">${[0, 1, 2, 3].map(i => `<button class="btn sm" data-eqs="${i}">${i + 1}${P.slots[i] === skSel ? ' ✓' : ''}</button>`).join('')}</div>` : ''}`; }
  B.innerHTML = `<div class="skwrap"><div class="frame skL"><div class="skhead"><span class="pill big">${points}</span><div class="sslots">${slots}</div></div><div class="tree">${br.map((n, b) => `<div class="bcol"><h3>${n}</h3>${col(b)}</div>`).join('')}</div></div><div class="frame skR">${det}</div></div>${soulsHTML()}`; bindSouls(B);
  $$('.node').forEach(b => b.onclick = () => { skSel = b.dataset.k; renderPanel(); sfx('ui'); });
  const l = $('#learn'); if (l) l.onclick = () => { learnSkill(skSel); renderPanel(); };
  $$('[data-eqs]').forEach(b => b.onclick = () => { const i = +b.dataset.eqs; const prev = P.slots.indexOf(skSel); if (prev >= 0) P.slots[prev] = null; P.slots[i] = skSel; uiDirty.hud = true; sfx('equip'); renderPanel(); });
}
// ---------- jobs ----------
function renderJobs(B) {
  const P = G.P;
  const unlocks = { tala: ['Roble', 'Pino', 'Abedul', 'Ébano', 'Sauce', 'Pino Escarchado', 'Ceniza'], mineria: ['Cobre', 'Hierro', 'Plata', 'Oro', 'Mithril', 'Adamantita', 'Cristal Rúnico'], herbo: ['Hierba Verde', 'Flor Azul', 'Raíz Roja', 'Loto Gris', 'Flor de Luna', 'Flor de Nieve', 'Hierba Ígnea'], pesca: ['Sardina/Trucha/Carpa', 'Salmón/Lubina/Perca', 'Pez Globo/Anguila/Lucio', 'Pez Espada/Trucha Dorada/Pez Luna', 'Pez de Hielo/Pez Linterna', 'Atún Real/Koi', 'Pez Dragón'] };
  const tools = { tala: 'Hacha', mineria: 'Pico', pesca: 'Caña' };
  B.innerHTML = `<div class="frame jobs">${Object.keys(JOBS).map(k => { const J = P.jobs[k], D = JOBS[k]; let next = ''; if (unlocks[k]) { const t = RESLV.findIndex((l, i) => i > 0 && l > J.lv); next = t > 0 ? `Nivel ${RESLV[t]}: ${unlocks[k][t - 1]}` : 'Todo desbloqueado'; } else next = 'Fabrica en ' + (k === 'herreria' ? 'herrerías' : k === 'alquimia' ? 'alquimistas' : 'posadas');
    const tl = tools[k] ? ` · ${tools[k]}: ${bestTool(k) ? (ITEMS[(G.P.tEq || {})[k]] ? ITEMS[G.P.tEq[k]].n : ['', 'Cobre', 'Hierro', 'Mithril', 'Rúnico'][bestTool(k)] || bestTool(k)) : '<span class="bad">ninguna</span>'}` : '';
    return `<div class="job">${iconHTML(D.icon === 'herb' ? ['herb', 1] : D.icon === 'potion' ? ['potion', '#c040e0'] : D.icon === 'food' ? ['food', 2] : D.icon === 'anvil' ? ['anvil'] : [D.icon, 2], 36)}<div class="jb"><b>${D.n} <span class="pill">Nv. ${J.lv}</span></b><div class="bar xp"><i style="width:${J.lv >= JOBMAX ? 100 : (100 * J.xp / jobXpToNext(J.lv)).toFixed(1)}%"></i></div><small>${esc(D.desc)}</small><small class="nx">${esc(next)}${tl}</small><div class="perks">${perkLine(k)}</div></div></div>`; }).join('')}</div>`;
}
// ---------- quests ----------
// Categoría de una misión para el panel: historia (principal), trabajo (tablón del gremio u oficios) o secundaria.
function questCat(Q) {
  if (!Q) return 'side'; if (Q.main) return 'story'; if (Q.board) return 'work';
  const R = Q.rew || {}, mat = it => /^(log|ore|herb)\d/.test(it || '') || (typeof FISH !== 'undefined' && FISH.some(f => f[0] === it));
  if (R.job || (Q.obj && Q.obj.length && Q.obj.every(o => o.t === 'job' || o.t === 'craft' || (o.t === 'item' && mat(o.it))))) return 'work';
  return 'side';
}
let qFilt = 'all', qDoneSel = null;
function qFold() { SETTINGS.qFold = SETTINGS.qFold || {}; return SETTINGS.qFold; }
function qDist(npc) { const P = G.P, p = npcWorldPos(npc); if (!p || P.map !== 'world') return p ? 9e8 : 1e9; return Math.hypot(p[0] - P.x / 16, p[1] - P.y / 16); }
function qGoNpc(npc, label, main) {
  const route = main && storyNpcRoute(npc).point;
  const loc = route ? route.loc : npcWorldPos(npc);
  if (!loc) { toast(L2('No sé dónde está ahora.', 'I don’t know where they are right now.'), 'warn'); return false; }
  setWp({ loc, t: route && route.t !== NPCS[npc]?.n ? route.t : label || NPCS[npc]?.n || npc, m: route?.m || 'world' });
  return true;
}
function renderQuests(B) {
  const P = G.P, act = Object.keys(P.quests.active).filter(id => QD(id)).sort((a, b) => (questReady(b) ? 1 : 0) - (questReady(a) ? 1 : 0) || (QD(b).main ? 1 : 0) - (QD(a).main ? 1 : 0));
  if (!qSel || !P.quests.active[qSel]) qSel = P.track && P.quests.active[P.track] ? P.track : act[0] || null;
  const QCAT = { story: [L2('Historia', 'Story'), L2('Misiones de historia', 'Story quests')], side: [L2('Secundaria', 'Side'), L2('Misiones secundarias', 'Side quests')], work: [L2('Trabajo', 'Work'), L2('Misiones de trabajo', 'Work quests')] };
  const cats = qFilt === 'all' || qFilt === 'done' ? ['story', 'side', 'work'] : [qFilt], F = qFold();
  const cnt = c => act.filter(id => questCat(QD(id)) === c).length, rdy = act.filter(questReady).length;
  const done = (P.qlog || []).slice().reverse().map(d => ({ ...d, n: QUESTS[d.id]?.n || d.n })), oldDone = Object.keys(P.quests.done || {}).filter(id => QUESTS[id] && !done.some(d => d.id === id));
  const tabs = `<div class="qtabs">${[['all', L2('Todas', 'All') + ' ' + act.length], ['story', '📜 ' + QCAT.story[0] + ' ' + cnt('story')], ['side', '❔ ' + QCAT.side[0] + ' ' + cnt('side')], ['work', '⚒ ' + QCAT.work[0] + ' ' + cnt('work')], ['done', '✓ ' + L2('Hechas', 'Done')]].map(([k, l]) => `<button class="qtab ${qFilt === k ? 'on' : ''} ${k !== 'all' && k !== 'done' ? 'qc-' + k : ''}" data-qf="${k}" title="${k === 'all' || k === 'done' ? '' : QCAT[k][1]}">${l}</button>`).join('')}</div>${rdy ? `<p class="qrdy">✨ ${rdy} ${L2(rdy > 1 ? 'listas para entregar' : 'lista para entregar', rdy > 1 ? 'ready to turn in' : 'ready to turn in')}</p>` : ''}`;
  const item = id => { const Q = QD(id), c = questCat(Q), r = questReady(id); return `<button class="qi ${qSel === id ? 'sel' : ''} ${Q.main ? 'main' : ''} qc-${c} ${r ? 'ready' : ''}" data-q="${id}"><span class="ex">${r ? '?' : '!'}</span><div><b>${esc(Q.n)}</b><small>${r ? '✨ ' + L2('Lista para entregar', 'Ready to turn in') : QCAT[c][0] + L2(' · Nv. ', ' · Lv. ') + Q.lv}</small></div>${P.track === id ? '<i class="trk">◆</i>' : ''}</button>`; };
  let list;
  if (qFilt === 'done') list = (done.length || oldDone.length) ? `<div class="qdone">${done.map((d, i) => `<button class="qi qc-${d.c} ${qDoneSel === 'l' + i ? 'sel' : ''}" data-qd="l${i}"><span class="ex">✓</span><div><b>${esc(d.n)}</b><small>${QCAT[d.c] ? QCAT[d.c][0] : ''}${d.d ? ' · ' + esc(d.d) : ''}</small></div></button>`).join('')}${oldDone.map(id => `<button class="qi qc-${questCat(QUESTS[id])} ${qDoneSel === id ? 'sel' : ''}" data-qd="${id}"><span class="ex">✓</span><div><b>${esc(QUESTS[id].n)}</b><small>${QCAT[questCat(QUESTS[id])][0]}</small></div></button>`).join('')}</div>` : `<p class="hint">${L2('Todavía no has completado ninguna misión.', 'You have not completed any quest yet.')}</p>`;
  else list = act.length ? cats.map(c => { const ids = act.filter(id => questCat(QD(id)) === c), fold = qFilt === 'all' && F[c]; return `<h3 class="qcat qc-${c} fold" data-qfold="${c}">${qFilt === 'all' ? (fold ? '▸ ' : '▾ ') : ''}${QCAT[c][1]} <span class="pill">${ids.length}</span></h3>` + (fold ? '' : ids.length ? ids.map(item).join('') : `<p class="hint qnone">${c === 'story' ? L2('Ninguna activa ahora.', 'None active right now.') : c === 'side' ? L2('Habla con personajes con <b class="exc">!</b> para conseguir más.', 'Talk to characters with <b class="exc">!</b> to get more.') : L2('Tablón del gremio y encargos de oficio (tala, pesca, minería…).', 'Guild board and trade jobs (logging, fishing, mining…).')}</p>`); }).join('') : '<p class="hint">No tienes misiones activas. Busca personajes con <b class="exc">!</b> sobre la cabeza.</p>';
  let det = '', portraitQuest = null;
  if (qFilt === 'done') { const d = qDoneSel && qDoneSel[0] === 'l' ? done[+qDoneSel.slice(1)] : qDoneSel && QUESTS[qDoneSel] ? { id: qDoneSel, n: QUESTS[qDoneSel].n, c: questCat(QUESTS[qDoneSel]) } : null;
    if (d) { const Q = QUESTS[d.id], R = (Q && Q.rew) || {}; portraitQuest = Q; det = `<h2>✓ ${esc(d.n)}</h2><p class="sub">${QCAT[d.c] ? QCAT[d.c][1] : ''}${d.d ? ' · ' + L2('Completada el ', 'Completed on ') + esc(d.d) : ''}</p>${Q ? `<p>${esc(Q.desc)}</p>` : ''}<h3>${L2('Lo que ganaste', 'What you earned')}</h3><div class="rew">${(d.xp || R.xp) ? `<span>${fmt(d.xp || R.xp)} XP</span>` : ''}${(d.g || R.gold) ? `<span>${iconHTML(['coin'], 14)} ${fmt(d.g || R.gold)}</span>` : ''}${(R.items || []).filter(([id]) => ITEMS[id]).map(([id, n]) => `<span>${iconHTML(ITEMS[id].icon, 16)} ${esc(ITEMS[id].n)}${n > 1 ? ' ×' + n : ''}</span>`).join('')}</div>${Q && Q.offer ? `<h3>${L2('Lo que te contaron', 'What they told you')}</h3>${[].concat(Q.offer).map(l => `<p class="hint">«${esc(l)}»</p>`).join('')}` : ''}${Q && Q.done ? `<h3>${L2('Cómo terminó', 'How it ended')}</h3>${[].concat(Q.done).map(l => `<p class="hint">«${esc(l)}»</p>`).join('')}` : ''}`; }
    else det = `<p class="hint">${L2('Elige una misión para releerla y ver lo que ganaste.', 'Pick a quest to reread it and see what you earned.')}</p>`; }
  else if (qSel && cats.includes(questCat(QD(qSel)))) { const Q = QD(qSel), R = Q.rew, r = questReady(qSel), tn = turnInNpc(Q); portraitQuest = Q; det = `<h2>${esc(Q.n)}</h2><p class="sub">${({ story: L2('Misión de historia (principal)', 'Story quest (main)'), side: L2('Misión secundaria', 'Side quest'), work: L2('Misión de trabajo', 'Work quest') })[questCat(Q)]} · Entrega: ${esc(NPCS[tn] ? NPCS[tn].n : 'Kael')}</p>${r ? `<p class="qrdy big">✨ ${L2('¡Lista para entregar! Ve con ', 'Ready to turn in! Go to ')}<b>${esc(NPCS[tn] ? NPCS[tn].n : 'Kael')}</b>${esc(npcPlace(tn))}.</p>` : ''}<p>${esc(Q.desc)}</p><h3>Objetivos</h3><ul class="objs">${Q.obj.map((o, i) => `<li class="${objCount(Q, i) >= (o.n || 1) ? 'ok' : ''}">${esc(objText(Q, i))}</li>`).join('')}</ul>
    <h3>Guía paso a paso</h3><ol class="guide">${questGuide(qSel).map(g => `<li>${g}</li>`).join('')}</ol>
    <h3>Recompensas</h3><div class="rew">${R.xp ? `<span>${fmt(R.xp)} XP</span>` : ''}${R.gold ? `<span>${iconHTML(['coin'], 14)} ${fmt(R.gold)}</span>` : ''}${(R.items || []).map(([id, n]) => `<span>${iconHTML(ITEMS[id].icon, 16)} ${esc(ITEMS[id].n)}${n > 1 ? ' ×' + n : ''}</span>`).join('')}</div>
    <div class="row">${r ? `<button class="btn gold qgo" id="qgo">➜ ${L2('Ir a entregar', 'Go turn in')}</button>` : ''}<button class="btn ${r ? '' : 'gold'}" id="qtrack">${P.track === qSel ? 'Siguiendo ✓' : 'Seguir en pantalla'}</button><button class="btn" id="qmap">Ver en el mapa</button>${!Q.main ? `<button class="btn danger" id="qab">${qAbandon === qSel ? '¿Seguro? Abandonar' : 'Abandonar'}</button>` : ''}</div>`; }
  const offr = Object.keys(QUESTS).filter(canOffer).filter(id => NPCS[QUESTS[id].giver]).map(id => [id, qDist(QUESTS[id].giver)]).sort((a, b) => a[1] - b[1]);
  const dTxt = d => d >= 9e8 ? '' : ` <small class="qdist">· ${d < 1.5 ? L2('aquí', 'here') : Math.round(d) + ' ' + L2('pasos', 'steps')}</small>`;
  const avail = qFilt === 'done' ? '' : cats.map(c => { const ids = offr.filter(([id]) => questCat(QUESTS[id]) === c).slice(0, 6); return ids.length ? `<h4 class="qcat qc-${c}">${QCAT[c][1]}</h4><ul class="avail">${ids.map(([id, d]) => `<li><button class="qav" data-qa="${id}">📍 ${esc(QUESTS[id].n)} — ${esc(NPCS[QUESTS[id].giver].n)}${dTxt(d)}</button></li>`).join('')}</ul>` : ''; }).join('');
  const storyPanel = qFilt === 'all' || qFilt === 'story';
  const storyHelp = storyPanel ? `<div class="row"><button class="btn sm" id="qStoryBook">${L2('Historia del Vínculo', 'Story of the Bond')}</button></div>${storyContinueHTML(P)}` : '';
  B.innerHTML = `<div class="qwrap"><div class="frame qL">${tabs}${storyHelp}${list}${avail ? `<h3>${L2('Disponibles (las más cercanas primero)', 'Available (nearest first)')}</h3><p class="hint qnone">${L2('Toca una para ver dónde está en el mapa.', 'Tap one to see where it is on the map.')}</p>${avail}` : ''}${qFilt === 'all' ? `<h3>Guía del aventurero</h3>${GUIDE.map((g, i) => `<details class="gd"${i === 0 && !act.length ? ' open' : ''}><summary>${esc(g[0])}</summary><p>${g[1]}</p></details>`).join('')}` : ''}</div><div class="frame qR">${det || '<p class="hint">Selecciona una misión.</p>'}</div></div>`;
  const detail = B.querySelector('.qR');
  renderStoryEnemies(detail, portraitQuest, P.cls);
  uitAlborQuests(B);
  const storyBook = $('#qStoryBook');
  if (storyBook) storyBook.onclick = () => openBook('historia');
  const followStory = $('#qcontinue');
  if (followStory) followStory.onclick = () => {
    const Q = nextStoryQuest(P);
    const route = Q && storyNpcRoute(Q.giver);
    if (route?.point) { setWp(route.point); closePanel(); }
  };
  $$('[data-qf]').forEach(b => b.onclick = () => { qFilt = b.dataset.qf; qAbandon = null; renderPanel(); });
  $$('[data-qfold]').forEach(h => h.onclick = () => { if (qFilt !== 'all') return; const c = h.dataset.qfold; F[c] = !F[c]; saveSettings(); renderPanel(); });
  $$('[data-qd]').forEach(b => b.onclick = () => { qDoneSel = b.dataset.qd; renderPanel(); });
  $$('[data-qa]').forEach(b => b.onclick = () => { const Q = QUESTS[b.dataset.qa]; if (Q && qGoNpc(Q.giver, Q.n + ' — ' + NPCS[Q.giver].n, Q.main)) { panelTab = 'map'; renderPanel(); } });
  const qg = $('#qgo'); if (qg) qg.onclick = () => { const Q = QD(qSel), n = turnInNpc(Q); P.track = qSel; uiDirty.quest = true; if (qGoNpc(n, L2('Entregar: ', 'Turn in: ') + Q.n, Q.main)) closePanel(); };
  const qm = $('#qmap'); if (qm) qm.onclick = () => { P.track = qSel; uiDirty.quest = true; panelTab = 'map'; renderPanel(); };
  $$('.qi[data-q]').forEach(b => b.onclick = () => { qSel = b.dataset.q; qAbandon = null; renderPanel(); });
  const t = $('#qtrack'); if (t) t.onclick = () => { P.track = qSel; uiDirty.quest = true; renderPanel(); };
  const a = $('#qab'); if (a) a.onclick = () => { if (qAbandon !== qSel) { qAbandon = qSel; renderPanel(); return; } delete P.quests.active[qSel]; if (P.track === qSel) P.track = null; qSel = null; qAbandon = null; uiDirty.quest = true; renderPanel(); };
}
let qAbandon = null;
// ---------- bestiary ----------
let bSel = null, bReg = 'all', bPage = 0;
const BEST_PAGE_SIZE = 48;
const AI_N = { passive: 'Pacífico', aggro: 'Agresivo', ranged: 'A distancia', charge: 'Embiste' };
const BEST_MINI = new Map(); let BEST_TOK = 0;
// retratos que pinta otra capa con los dibujos de Sergio (r133 / r143): aquí no se tocan
// trabajo por trozos: lo que cabe en 8 ms al momento y el resto en los fotogramas siguientes; devuelve una promesa
function bestChunk(items, fn) { let i = 0; return new Promise(res => { const step = () => { const t0 = performance.now(); while (i < items.length && performance.now() - t0 < 8) { const it = items[i++]; if (!it || it.isConnected === false) continue; try { fn(it); } catch (e) { } } if (i < items.length) requestAnimationFrame(step); else res(); }; if (items.length) requestAnimationFrame(step); else res(); }); }
const BEST_OWN = id => (typeof R133_OF !== 'undefined' && R133_OF.has(id)) || (typeof R143_OF !== 'undefined' && R143_OF.has(id));
function renderBestiary(B) {
  const P = G.P, best = P.best || {};
  // 6.13: 221 de 361 enemigos (fondo marino, Archipiélago, Cielo, Velo, países, portales, Mar de Dawn) solo salían en «Todos».
  // Ahora hay pestañas por nivel (todos caen en una) y una del Mar de Dawn.
  const regs = REGIONS.filter(R => R.k !== 'mar').concat([{ k: 'cueva', n: 'Cuevas' }, { k: 'dawn', n: '🏴‍☠️ ' + L2('Mar de Dawn', 'Dawn Sea') }]).concat([0, 100, 200, 300, 400, 500, 600].map(l => ({ k: 'lv' + l, n: L2('Nv. ', 'Lv. ') + Math.max(1, l) + (l === 600 ? '+' : '-' + (l + 99)) })));
  const entries = []; for (const id in MOBS) entries.push({ id, def: MOBS[id], boss: false, kills: best[id] || 0 });
  for (const id in BOSSES) entries.push({ id: 'B_' + id, bid: id, def: BOSSES[id], boss: true, kills: best['B_' + id] || (P.bossKills[id] || 0) });
  const lv0 = e => Array.isArray(e.def.lv) ? e.def.lv[0] : (e.def.lv || 1);
  const isDawn = e => { const id = e.boss ? e.bid : e.id; return /^(dawn_|shells_|orange_|syrup_|baratie_|con_|rare_|alvida)/.test(id) || (typeof DAWN_RETO !== 'undefined' && !!DAWN_RETO[id]); };
  const inReg = e => bReg === 'all' || (bReg === 'cueva' && e.def.cave) || (bReg === 'dawn' && isDawn(e)) || (/^lv\d+$/.test(bReg) && (l => { const s = +bReg.slice(2); return s === 600 ? l >= 600 : l >= s && l < s + 100; })(lv0(e))) || (e.boss ? bossRegion(e.bid) === bReg : (e.def.reg || []).includes(bReg));
  const list = entries.filter(inReg).sort((a, b) => (a.boss - b.boss) || ((a.def.lv[0] || a.def.lv) - (b.def.lv[0] || b.def.lv)));
  const known = entries.filter(e => e.kills > 0).length;
  const paged = B.id === 'encMobs';
  const lastPage = Math.max(0, Math.ceil(list.length / BEST_PAGE_SIZE) - 1);
  bPage = clamp(bPage, 0, lastPage);
  const visible = paged ? list.slice(bPage * BEST_PAGE_SIZE, (bPage + 1) * BEST_PAGE_SIZE) : list;
  const cur = visible.find(e => e.id === bSel) || visible[0];
  bSel = cur?.id || null;
  const pageControls = paged && lastPage > 0 ? `<div class="row">
    <button class="btn sm" data-bpage="-1" ${bPage === 0 ? 'disabled' : ''}>‹ ${L2('Anterior', 'Previous')}</button>
    <span class="pill" aria-live="polite">${bPage + 1}/${lastPage + 1}</span>
    <button class="btn sm" data-bpage="1" ${bPage === lastPage ? 'disabled' : ''}>${L2('Siguiente', 'Next')} ›</button></div>` : '';
  const row = e => `<button class="bst ${bSel === e.id ? 'sel' : ''} ${e.kills ? '' : 'unk'} ${e.boss ? 'boss' : ''}" data-b="${e.id}"><canvas width="32" height="32" data-bc="${e.id}"></canvas><span><b>${e.kills ? esc(e.def.n) : '???'}</b><small>${e.boss ? 'Jefe · ' : ''}Nv. ${Array.isArray(e.def.lv) ? e.def.lv[0] + '–' + e.def.lv[1] : e.def.lv}</small></span></button>`;
  let det = '<p class="hint">Derrota enemigos para registrarlos.</p>';
  if (cur) { const D = cur.def, lv = Array.isArray(D.lv) ? Math.round((D.lv[0] + D.lv[1]) / 2) : D.lv, st = mobStats(D, lv, cur.boss); const k = cur.kills;
    const where = D.where ? D.where : cur.boss ? (REGIONS.find(r => r.k === bossRegion(cur.bid)) || {}).n || '' : (D.reg || []).map(r => (REGIONS.find(x => x.k === r) || {}).n).filter(Boolean).join(', ');
    const drops = (D.reward ? [...(D.drops || []),[D.reward,1]] : (D.drops || [])).map(([id, ch]) => `<span>${iconHTML(ITEMS[id].icon, 16)} ${k ? esc(ITEMS[id].n) : '???'}${cur.boss ? '' : ` <small>${k >= 5 ? (ch * 100).toFixed(ch < 0.05 ? 1 : 0) + '%' : ''}</small>`}</span>`).join('');
    const extra = cur.boss ? `${D.acc ? `<span>${iconHTML(ITEMS[D.acc].icon, 16)} ${k ? esc(ITEMS[D.acc].n) : '???'}</span>` : ''}${(D.cos || []).map(c => `<span>${iconHTML(['hanger'], 16)} ${k ? esc(COSM[c].n) : '???'} <small>${(P.wardrobe || []).includes(c) ? '✓' : ''}</small></span>`).join('')}` : '';
    det = `<div class="bhead"><canvas id="bBig" width="96" height="96"></canvas><div><h2>${k ? esc(D.n) : '???'}</h2><p class="sub">${cur.boss ? 'Jefe' : AI_N[D.ai] || ''} · Nivel ${Array.isArray(D.lv) ? D.lv[0] + '–' + D.lv[1] : D.lv}</p><p class="sub">${esc(where)}</p></div></div>
      <div class="stats">${statLine('Derrotados', fmt(k))}${k ? statLine('Vida (nv. ' + lv + ')', fmt(st.hp)) + statLine('Ataque', fmt(st.atk)) + statLine('Defensa', fmt(st.def)) + statLine('Experiencia', fmt(cur.boss ? Math.round(st.xp * 1.6) : st.xp)) : ''}${D.poison ? statLine('Efecto', 'Veneno') : D.burn ? statLine('Efecto', 'Quemadura') : ''}</div>
      <h3>Botín</h3><div class="rew bdrops">${drops}${extra}</div>${k && k < 5 && !cur.boss ? '<p class="hint">Derrota 5 para conocer las probabilidades de botín.</p>' : ''}${!k ? '<p class="hint">Aún no lo has derrotado. Búscalo en ' + esc(where || 'el mundo') + '.</p>' : ''}`; }
  B.innerHTML = `<div class="bwrap"><div class="frame bL"><div class="chips"><button class="chip ${bReg === 'all' ? 'on' : ''}" data-br="all">Todos</button>${regs.map(R => `<button class="chip ${bReg === R.k ? 'on' : ''}" data-br="${R.k}">${esc(R.n)}</button>`).join('')}</div><p class="hint">Registrados: ${known}/${entries.length}</p>${pageControls}<div class="blist">${visible.map(row).join('')}</div></div><div class="frame bR">${det}</div></div>`;
  $$('[data-br]', B).forEach(b => b.onclick = () => { bReg = b.dataset.br; bSel = null; bPage = 0; sfx('ui'); renderPanel(); });
  $$('[data-bpage]', B).forEach(b => b.onclick = () => { bPage += Number(b.dataset.bpage); bSel = null; sfx('ui'); renderPanel(); });
  $$('[data-b]', B).forEach(b => b.onclick = () => { bSel = b.dataset.b; sfx('ui'); renderPanel(); });
  const drawMob = (cv, e, big) => { const A = mobAtlasFor(e.def.art); const x = cv.getContext('2d'); x.imageSmoothingEnabled = false; const s = Math.min(cv.width / A.fw, cv.height / A.fh) * (big ? 1 : 1.1); x.clearRect(0, 0, cv.width, cv.height); if (!e.kills) x.filter = 'brightness(0)'; x.drawImage(A.img, A.idx.idle * A.fw, 0, A.fw, A.fh, (cv.width - A.fw * s) / 2, cv.height - A.fh * s, A.fw * s, A.fh * s); x.filter = 'none'; };
  // 6.13: los retratos se dibujaban todos de golpe (~260 sprites, 2 s al abrir). Ahora se guardan ya dibujados (BEST_MINI)
  // y se pintan poco a poco: lo que cabe en 8 ms al momento y el resto en los fotogramas siguientes, sin congelar la ventana.
  const byId = new Map(entries.map(e => [e.id, e])), cvs = $$('[data-bc]', B), tok = ++BEST_TOK;
  const drawMini = (cv, e) => { const key = e.id + (e.kills ? '' : ':?'); let c = BEST_MINI.get(key); if (!c) { c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; drawMob(c, e); BEST_MINI.set(key, c); } const x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height); x.drawImage(c, 0, 0); };
  let bi = 0; const step = () => { if (tok !== BEST_TOK) return; const t0 = performance.now(); while (bi < cvs.length && performance.now() - t0 < 8) { const cv = cvs[bi++]; const id = cv.dataset.bc, e = cv.isConnected && byId.get(id); if (e && !BEST_OWN(id)) drawMini(cv, e); } if (bi < cvs.length) requestAnimationFrame(step); };
  const bb = B.querySelector('#bBig');
  requestAnimationFrame(() => {
    if (tok !== BEST_TOK || !bb?.isConnected || $('#panel').hidden && paged) return;
    if (cur && !BEST_OWN(cur.id)) drawMob(bb, cur, true);
    step();
  });
}
function bossRegion(id) { const b = G.world.bosses.find(x => x.id === id); return b ? (regionAt(b.x, b.y) || {}).k : null; }
const GUIDE = [
  ['Primeros pasos', 'Habla con los personajes que tienen <b>!</b> sobre la cabeza para recibir misiones. La misión que sigues aparece arriba a la izquierda y la <b>flecha dorada</b> alrededor de tu héroe apunta al objetivo (también en el minimapa). Cuando aparece <b>?</b> sobre alguien, vuelve a hablarle para cobrar la recompensa.'],
  ['Combate', 'Toca la <b>espada</b> para atacar (mantén pulsado para atacar seguido). El botón del <b>corredor</b> esquiva y te hace invulnerable un instante. Las habilidades se colocan en los botones redondos: aprende una en Habilidades y toca un botón vacío <b>+</b>.'],
  ['Subir de nivel', 'Ganas experiencia al derrotar enemigos, completar misiones y trabajar en los oficios. Cada nivel da puntos de <b>atributo</b> (Personaje) y de <b>habilidad</b>. Busca zonas acordes a tu nivel: el mapa muestra el rango de cada región. El nivel máximo es ' + MAXLV + '.'],
  [L2('Oficios', 'Trades'), L2('Mira te da el <b>hacha</b>, la <b>caña</b> y el <b>pico</b>. Usa sus casillas en la barra inferior junto a un árbol, al agua o a una veta. Los materiales mejores requieren más nivel de oficio y mejores herramientas.', 'Mira gives you an <b>axe</b>, a <b>rod</b> and a <b>pickaxe</b>. Use their slots on the bottom bar near a tree, water or an ore vein. Better materials require higher trade levels and better tools.')],
  ['Equipo y forja', 'En la herrería se forjan armas, cascos, armaduras, grebas y botas. Cada pieza pide nivel, oro y a veces materiales. Todo lo que equipas se ve en tu personaje. En el <b>Armario</b> puedes ponerte cosméticos encima sin perder estadísticas.'],
  ['Viajar', 'Toca las <b>piedras de viaje</b> para activarlas; después puedes viajar entre ellas desde el mapa. Para llegar a otras tierras habla con la capitana Marina en Puerto Coral.'],
  ['Morir y guardar', 'Si caes, reapareces en la última ciudad y pierdes un poco de oro. La partida se guarda sola; descansar en la posada también guarda.'],
  ['Jugar en grupo', 'Abre el menú › Grupo para crear o unirte a un equipo con amigos. Los enemigos y la experiencia se comparten mientras estéis cerca.'],
];
function npcPlace(id) { const p = npcWorldPos(id); if (!p) return ''; const W = G.world, i = W.I(clamp(p[0] | 0, 0, W.w - 1), clamp(p[1] | 0, 0, W.h - 1)); return W.townAt[i] >= 0 ? ' en ' + TOWNS[W.townAt[i]].n : ' en ' + REGIONS[W.reg[i]].n; }
function questGuide(id) {
  const Q = QD(id), out = [];
  const requirement = Q.main && storyGuideRequirement(Q);
  if (requirement) out.push(esc(requirement));
  if (questReady(id)) { const n = turnInNpc(Q); return [...out,'¡Objetivos cumplidos! Vuelve con <b>' + esc(NPCS[n] ? NPCS[n].n : 'Kael') + '</b>' + esc(npcPlace(n)) + ' y háblale para cobrar la recompensa (sigue la flecha dorada).']; }
  Q.obj.forEach((o, i) => {
    const done = objCount(Q, i) >= (o.n || 1); if (done) return; let h = '';
    if (o.t === 'kill') { const c = nearestCampOf(o.m, o.fam); const R = c ? regionAt(c.x, c.y) : null; h = 'Busca ' + esc(o.m ? MOBS[o.m].n : famName(o.fam)) + (R ? ' en <b>' + esc(R.n) + '</b>' + L2(' (Nv. ', ' (Lv. ') + R.lv[0] + '–' + R.lv[1] + ')' : '') + '. La flecha dorada marca el campamento más cercano.'; }
    else if (o.t === 'boss') { const B = BOSSES[o.b], b = G.world.bosses.find(x => x.id === o.b); const R = b ? regionAt(b.x, b.y) : null; h = 'Derrota a <b>' + esc(B.n) + '</b>' + L2(' (Nv. ', ' (Lv. ') + B.lv + ')' + (R ? ' en ' + esc(R.n) : '') + '. Lleva pociones y esquiva las zonas rojas. Recomendado: nivel ' + Math.max(1, B.lv - 1) + ' o más.'; }
    else if (o.t === 'talk') h = 'Habla con <b>' + esc(NPCS[o.npc].n) + '</b>' + esc(npcPlace(o.npc)) + '.';
    else if (o.t === 'item') { const I_ = ITEMS[o.it]; const src = itemSource(o.it); h = 'Consigue <b>' + esc(I_.n) + '</b>' + (o.n > 1 ? ' ×' + o.n : '') + (src ? ': ' + src : '') + '.'; }
    else if (o.t === 'job' && typeof HB_JOBS !== 'undefined' && HB_JOBS[o.job]) h = HB_JOBS[o.job]();
    else if (o.t === 'job') { const J = { tala: ['tala árboles', 'hacha'], pesca: ['pesca en ríos o lagos', 'caña'], mineria: ['mina vetas de mineral', 'pico'], herbo: ['recoge hierbas', ''] }[o.job] || ['trabaja', '']; h = 'Acércate y ' + J[0] + ' pulsando el botón de <b>acción</b>' + (J[1] ? ' (necesitas un ' + J[1] + ' en la mochila' + (bestTool(o.job) ? ' — ya lo tienes' : ': pídeselo a la Anciana Mira') + ')' : '') + '.'; }
    else if (o.t === 'craft') h = 'Ve a la herrería de una ciudad, habla con el herrero y elige <b>Forjar</b>. Allí ves los materiales que faltan.';
    else if (o.t === 'level') h = 'Gana experiencia derrotando enemigos y completando misiones hasta el nivel ' + o.n + '.';
    if (h) out.push(h);
  });
  if (!out.length) out.push('Sigue la flecha dorada.');
  return out;
}
function itemSource(id) {
  const I_ = ITEMS[id]; if (!I_) return '';
  const mobs = Object.keys(MOBS).filter(k => (MOBS[k].drops || []).some(d => d[0] === id)).map(k => MOBS[k].n);
  if (mobs.length) return 'lo sueltan ' + esc(mobs.slice(0, 3).join(', '));
  if (I_.fish) return 'se pesca (Pesca nivel ' + RESLV[I_.tier] + ')'; if (/^log/.test(id)) return 'se tala (Tala nivel ' + RESLV[I_.tier] + ')'; if (/^ore/.test(id)) return 'se mina (Minería nivel ' + RESLV[I_.tier] + ')'; if (/^herb/.test(id)) return 'se recoge (Herboristería)';
  const r = RECIPES.find(r => r.out === id); if (r) return 'se fabrica con ' + JOBS[r.job].n;
  return '';
}
// ---------- world map ----------
let mapView = null;
function renderMap(B) {
  const W = G.world, bits = G.P.exploredBits, seen = (x, y) => { const i = W.I(x, y); return !!(bits[i >> 3] & (1 << (i & 7))); };
  const regs = REGIONS.filter(R => R.k !== 'mar').slice().sort((a, b) => a.lv[0] - b.lv[0]).map(R => { const k = seen(R.c[0], R.c[1]), ws = WAYSTONES.find(w => w.k === R.k) || (R.k === 'valle' ? WAYSTONES[0] : null), on = ws && G.P.ws[ws.k]; const cur = G.P.lv >= R.lv[0] && G.P.lv <= R.lv[1]; return `<div class="mreg ${k ? '' : 'dim'} ${cur ? 'cur' : ''}"><b>${k ? esc(R.n) : '???'}</b><small>Nv. ${R.lv[0]}–${R.lv[1]}</small>${on ? '<i class="mws" title="Piedra de viaje activada"></i>' : ''}</div>`; }).join('');
  B.innerHTML = `<div class="frame mapwrap"><div class="mapmain"><canvas id="wm"></canvas><div class="maplegend"><span><i style="background:#ffe040"></i>Misión</span><span><i style="background:#4ad8f0"></i>Piedra de viaje (toca para viajar)</span><span><i style="background:#ffffff"></i>Tú</span>${G.remote.size ? '<span><i style="background:#5ae0ff"></i>Jugadores</span>' : ''}</div></div><div class="mapregs"><h3>Regiones</h3>${regs}</div></div>`;
  const cvs = $('#wm'); const wrap = cvs.parentElement;
  const rw = wrap.clientWidth - 8, rh = Math.max(200, wrap.clientHeight - 30); const sc = Math.max(1, Math.min(rw / W.w, rh / W.h)); cvs.width = Math.floor(W.w * sc); cvs.height = Math.floor(W.h * sc); cvs.style.width = cvs.width + 'px'; cvs.style.height = cvs.height + 'px';
  const x = cvs.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(mmBase, 0, 0, cvs.width, cvs.height);
  // fog
  const fog = mkCanvas(W.w, W.h), fx = fog.getContext('2d'), id = fx.createImageData(W.w, W.h), d = new Uint32Array(id.data.buffer);
  for (let i = 0; i < W.w * W.h; i++) if (!(bits[i >> 3] & (1 << (i & 7)))) d[i] = rgbU(18, 14, 12, 225);
  fx.putImageData(id, 0, 0); x.drawImage(fog, 0, 0, cvs.width, cvs.height);
  x.font = `bold ${Math.round(9 + sc * 1.5)}px 'Pixelify Sans', monospace`; x.textAlign = 'center';
  const label = (s, tx, ty, col) => { x.lineWidth = 3; x.strokeStyle = 'rgba(10,6,4,0.9)'; x.strokeText(s, tx * sc, ty * sc); x.fillStyle = col; x.fillText(s, tx * sc, ty * sc); };
  for (const R of REGIONS) if (R.k !== 'mar') { const i = W.I(R.c[0], R.c[1]); if (bits[i >> 3] & (1 << (i & 7))) label(R.n, R.c[0], R.c[1] - 6, '#e8dcc0'); else label('???', R.c[0], R.c[1] - 6, '#8a7a6a'); }
  for (const t of TOWNS) { const cxp = (t.x0 + t.x1) / 2, cyp = (t.y0 + t.y1) / 2; x.fillStyle = '#c0302a'; x.fillRect(cxp * sc - 4, cyp * sc - 4, 8, 8); x.strokeStyle = '#ffe8a0'; x.strokeRect(cxp * sc - 4, cyp * sc - 4, 8, 8); label(t.n, cxp, cyp + 8, '#ffd23a'); }
  for (const w of WAYSTONES) { const on = G.P.ws[w.k]; x.fillStyle = on ? '#4ad8f0' : '#3a4a5a'; x.beginPath(); x.arc(w.x * sc, w.y * sc, 4, 0, 7); x.fill(); x.strokeStyle = '#0a1a24'; x.stroke(); }
  const tg = guideTarget(); if (tg) { const loc = guidePos(tg); if (loc) { x.fillStyle = '#ffe040'; x.beginPath(); x.arc(loc[0] * sc, loc[1] * sc, 5 + Math.sin(G.t * 4), 0, 7); x.fill(); x.fillStyle = '#1a1010'; x.fillText('!', loc[0] * sc, loc[1] * sc + 4); } }
  mapExtras(x, sc); mapFriends(x, sc);
  const P = G.P, px = (P.map === 'world' ? P.x : P.retX || P.x) / 16, py = (P.map === 'world' ? P.y : P.retY || P.y) / 16; x.fillStyle = '#ffffff'; x.strokeStyle = '#1a1010'; x.lineWidth = 2; x.beginPath(); x.arc(px * sc, py * sc, 5, 0, 7); x.stroke(); x.fill();
  cvs.onclick = e => { const r = cvs.getBoundingClientRect(); const mx = (e.clientX - r.left) / sc, my = (e.clientY - r.top) / sc; const w = WAYSTONES.find(w => dist(w.x, w.y, mx, my) < 6 / sc + 3); if (w) { if (!G.P.ws[w.k]) { toast('Aún no has activado esa piedra de viaje', 'warn'); return; } if (G.P.map !== 'world' && !G.P.inside) return; closePanel(); travelTo(w.k); } };
}
// ---------- options ----------
const SETTINGS = { music: 0.5, sfx: 0.7, quality: 1, vib: 1, tips: 1, guide: 1 };
function loadSettings() { try { Object.assign(SETTINGS, JSON.parse(storage.get('thebound.settings') || '{}')); } catch (e) { } G.quality = SETTINGS.quality; }
function saveSettings() { storage.set('thebound.settings', JSON.stringify(SETTINGS)); G.quality = SETTINGS.quality; applyVolumes(); }
let wipeStep = 0;
function renderOpts(B) {
  const on = NET.room ? `Conectado · ${G.remote.size + 1} en el mundo` : (typeof phnIn === 'function' && phnIn()) ? `Online · ${phnRoomLabel(PHN.room)} · ${G.remote.size + 1} jugadores` : 'Sin conexión multijugador (modo individual)';
  B.innerHTML = `<div class="frame opts"><h3>Sonido</h3><label>Música <input type="range" id="oMus" min="0" max="1" step="0.05" value="${SETTINGS.music}"></label><label>Efectos <input type="range" id="oSfx" min="0" max="1" step="0.05" value="${SETTINGS.sfx}"></label>
  <h3>Juego</h3><label class="tg"><input type="checkbox" id="oQ" ${SETTINGS.quality ? 'checked' : ''}> Efectos visuales completos (desactiva si va lento)</label><label class="tg"><input type="checkbox" id="oV" ${SETTINGS.vib ? 'checked' : ''}> Vibración</label><label class="tg"><input type="checkbox" id="oG" ${SETTINGS.guide ? 'checked' : ''}> Flecha guía hacia la misión</label><label class="tg"><input type="checkbox" id="oT" ${SETTINGS.tips ? 'checked' : ''}> Consejos para principiantes</label><label class="tg"><input type="checkbox" id="oEv" ${SETTINGS.events !== false ? 'checked' : ''}> Eventos del mundo (asaltos, festivales, mercaderes...)</label><label class="tg"><input type="checkbox" id="oPvp" ${PVP.on ? 'checked' : ''}> PvP con amigos en el multijugador local (los dos deben activarlo)</label><label class="tg"><input type="checkbox" id="oWx" ${SETTINGS.weather !== false ? 'checked' : ''}> Clima y estaciones (lluvia, nieve, tormentas)</label>
  <h3>Partida</h3><div class="row"><button class="btn gold" id="oSave">Guardar ahora</button><button class="btn" id="oExp">Copiar código de partida</button><button class="btn" id="oImp">Cargar código</button></div><textarea id="oCode" placeholder="Pega aquí un código de partida" hidden></textarea><p class="hint" id="oMsg">Se guarda automáticamente cada 20 segundos${NET.db ? ' y en tu cuenta' : ''}.</p>
  <h3>En línea</h3><p class="hint">${on}</p>
  <h3>Controles</h3><p class="hint">Móvil: joystick para moverte, espada para atacar (mantén para atacar seguido), corredor para esquivar, botones redondos para habilidades y el botón de acción para hablar, talar, minar, pescar o recoger.<br>Teclado: WASD/flechas, Espacio/J atacar, E acción, Shift esquivar, 1-4 habilidades, H poción, I inventario, K habilidades, Q misiones, M mapa.</p>
  <div class="row"><button class="btn" id="oTitle">Volver al título</button><button class="btn" id="oSlots">Cambiar de personaje</button><button class="btn danger" id="oWipe">${wipeStep ? 'Toca otra vez para BORRAR la partida' : 'Borrar partida'}</button></div></div>`;
  $('#oMus').oninput = e => { SETTINGS.music = +e.target.value; saveSettings(); }; $('#oSfx').oninput = e => { SETTINGS.sfx = +e.target.value; saveSettings(); sfx('ui'); };
  $('#oQ').onchange = e => { SETTINGS.quality = e.target.checked ? 1 : 0; saveSettings(); }; $('#oV').onchange = e => { SETTINGS.vib = e.target.checked ? 1 : 0; saveSettings(); }; $('#oG').onchange = e => { SETTINGS.guide = e.target.checked ? 1 : 0; saveSettings(); }; $('#oT').onchange = e => { SETTINGS.tips = e.target.checked ? 1 : 0; saveSettings(); };
  $('#oSave').onclick = () => { saveGame(true); $('#oMsg').textContent = 'Partida guardada.'; };
  $('#oExp').onclick = async () => { saveGame(true); const code = await packCode({ v: 2, kind: 'hero', hero: serializeP(G.P) }); const ta = $('#oCode'); ta.hidden = false; ta.value = code; ta.select(); try { navigator.clipboard.writeText(code).then(() => $('#oMsg').textContent = 'Código copiado. Guárdalo para recuperar tu partida.', () => $('#oMsg').textContent = 'Selecciona y copia el código de arriba.'); } catch (e) { $('#oMsg').textContent = 'Selecciona y copia el código de arriba.'; } };
  $('#oImp').onclick = () => { const ta = $('#oCode'); if (ta.hidden) { ta.hidden = false; ta.value = ''; ta.focus(); $('#oMsg').textContent = 'Pega tu código y vuelve a tocar "Cargar código".'; return; } unpackCode(ta.value).then(d => { const o = d && (d.kind === 'hero' ? d.hero : d.kind === 'account' ? null : d); if (d && d.kind === 'account') { $('#oMsg').textContent = 'Ese es un código de CUENTA: impórtalo en la pantalla de título con "Importar cuenta".'; return; } if (!o || !o.cls || !o.name) throw 0; o.savedAt = Date.now(); G.noSave = true; storage.set(slotKey(SLOT), JSON.stringify(o)); $('#oMsg').textContent = 'Partida cargada: ' + o.name + ' (nivel ' + o.lv + '). Reiniciando…'; setTimeout(() => location.reload(), 600); }).catch(() => { $('#oMsg').textContent = 'El código no es válido. Revisa que esté completo (sin cortar).'; }); };
  $('#oTitle').onclick = () => { saveGame(true); location.reload(); };
  $('#oEv').onchange = e => { SETTINGS.events = e.target.checked; saveSettings(); };
  $('#oPvp').onchange = e => { PVP.on = e.target.checked; toast(PVP.on ? 'PvP activado: puedes luchar con amigos que también lo tengan activado' : 'PvP desactivado', 'info'); netPresence(true); };
  $('#oWx').onchange = e => { SETTINGS.weather = e.target.checked; saveSettings(); calcStats(G.P); };
  $('#oSlots').onclick = () => { saveGame(true); setTimeout(() => location.reload(), 300); };
  $('#oWipe').onclick = () => { if (!wipeStep) { wipeStep = 1; renderPanel(); setTimeout(() => { wipeStep = 0; }, 4000); return; } storage.del(slotKey(SLOT)); wipeCloud(); location.reload(); };
}
