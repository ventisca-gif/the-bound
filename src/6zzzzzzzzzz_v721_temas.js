// ================= 7.21: TEMAS DE INTERFAZ =================
// Sergio eligió todos los estilos de muestra: Opciones › Interfaz › Clásica (la de siempre), Dofus (oliva y lima, con la
// ventana de Características + Inventario), Reino Celestial (oro y zafiro), Fuego Dracónico (cobre y fuego) y Arcano
// Neón (morado y cian). Solo CSS + iconos SVG propios (nada de imágenes de otros juegos). Se guarda por móvil en
// SETTINGS.uiTheme. Con «Clásica» todo queda exactamente igual que antes.
const UIT_IC = {
  sword: '<path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6M16 16l4 4M19 21l2-2"/>',
  run: '<circle cx="14" cy="4.5" r="2"/><path d="M8 21l3-6 3 2v5M6 11l3-3h5l3 4 3 1M11 15l-2-4"/>',
  shield: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M12 7v10M8 11h8"/>',
  hammer: '<path d="M15 12l-8.4 8.4a2.1 2.1 0 01-3-3L12 9"/><path d="M18 15l4-4"/><path d="M21.5 11.5L17 7l-3-3H9l3 4v2l2 2h2z"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14c2 2.4 6 2.4 8 0M9 9.5h.01M15 9.5h.01"/>',
  head: '<circle cx="12" cy="9" r="5"/><path d="M4 21c1-5 5-7 8-7s7 2 8 7"/>', body: '<path d="M6 4l3-1 3 2 3-2 3 1 2 6-3 1v10H7V11l-3-1z"/>',
  legs: '<path d="M7 3h10l1 18h-4l-2-11-2 11H6z"/>', feet: '<path d="M8 3v11l-4 4v3h9v-4l2-2V3z"/>', ring: '<circle cx="12" cy="14" r="6"/><path d="M9 7l3-4 3 4"/>',
  neck: '<path d="M5 3c0 7 3 10 7 10s7-3 7-10"/><path d="M12 13v3"/><circle cx="12" cy="18.5" r="2.5"/>', diamond: '<path d="M12 3l9 9-9 9-9-9z"/>' };
const uitSvg = (k, c, glow, s = '58%') => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="filter:${glow ? `drop-shadow(0 0 3px ${glow}) ` : ''}drop-shadow(0 1px 0 #000)">${UIT_IC[k]}</svg>`;
// marco con esquinas de filigrana y gema (border-image en SVG, nítido a cualquier tamaño)
function uitFrame(m1, m2, gem, bg, spiral) { const s = `<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 96 96'>
<defs><linearGradient id='m' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${m1}'/><stop offset='.5' stop-color='${m2}'/><stop offset='1' stop-color='${m1}'/></linearGradient>
<radialGradient id='g' cx='.35' cy='.3' r='.8'><stop offset='0' stop-color='#fff'/><stop offset='.35' stop-color='${gem}'/><stop offset='1' stop-color='#000'/></radialGradient></defs>
<rect x='6' y='6' width='84' height='84' rx='6' fill='${bg}'/><rect x='4' y='4' width='88' height='88' rx='8' fill='none' stroke='url(#m)' stroke-width='4'/>
<rect x='10' y='10' width='76' height='76' rx='4' fill='none' stroke='${m2}' stroke-opacity='.4' stroke-width='1'/>
${[[0, 0, 0], [96, 0, 90], [96, 96, 180], [0, 96, 270]].map(([x, y, r]) => `<g transform='translate(${x} ${y}) rotate(${r})'>${spiral ? `<path d='M3 20 Q3 3 20 3' fill='none' stroke='${m2}' stroke-width='2.5'/><path d='M9 15 q0-6 6-6 q4 0 4 4 q0 3-3 3 q-2 0-2-2' fill='none' stroke='${m2}' stroke-width='1.6'/>` : `<path d='M2 20 Q2 2 20 2 L26 2 Q14 6 10 14 Q8 18 2 26z' fill='url(#m)'/><circle cx='11' cy='11' r='4.2' fill='url(#g)' stroke='${m1}' stroke-width='1.2'/>`}</g>`).join('')}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(s)}")`; }
const UIT = {
  albor: { n: () => L2('Ocaso de Albor', 'Albor Dusk'), d: () => L2('Ciruela, oro antiguo y celeste', 'Plum, antique gold and teal') },
  dofus: { n: () => 'Dofus', d: () => L2('Oliva y verde lima, con ficha de personaje', 'Olive and lime, with character sheet'), flat: 1, m1: '#2a2b20', m2: '#8a8c74', gem: '#b8e02a', bg: '#22241a', glass: 'radial-gradient(circle at 50% 30%,#3e4030,#141510 75%)', ring: 'linear-gradient(#6e7058,#2a2b20)', ic: '#d8ff5a', icAtk: '#1a2004', glow: '', hp: ['#ff7a6a', '#d8282a', '#7a0a0a'], mp: ['#7ad8ff', '#1a8ae0', '#0a3a7a'], text: '#e8e4d0', title: '#ffd23a', atk: 'radial-gradient(circle at 50% 30%,#d8ff5a,#6a8a08 75%)', acc: '#b8e02a', acc2: '#d8ff5a', accInk: '#1a2004' },
  celeste: { n: () => L2('Reino Celestial', 'Celestial Realm'), d: () => L2('Oro pulido y zafiro', 'Polished gold and sapphire'), m1: '#7a5a1c', m2: '#ffe7a0', gem: '#4fb3ff', bg: 'rgba(14,16,30,.9)', glass: 'radial-gradient(circle at 50% 30%,#2b3558,#0c0f1e 72%)', ring: 'conic-gradient(from 210deg,#6b4a12,#fff1b8,#b8862e,#fff1b8,#6b4a12,#e8c56a,#6b4a12)', ic: '#fff4cf', glow: '#ffd36a', hp: ['#ff7b6b', '#c4122a', '#5c0610'], mp: ['#8fd2ff', '#1d68e0', '#0a2563'], text: '#fff4cf', title: '#ffe7a0', atk: 'radial-gradient(circle at 50% 30%,#3a5cb8,#101c48 72%)', acc: '#e8c56a', acc2: '#fff1b8', accInk: '#2a1a04' },
  fuego: { n: () => L2('Fuego Dracónico', 'Dragon Fire'), d: () => L2('Cobre, brasas y gemas rojas', 'Copper, embers and red gems'), m1: '#3a1006', m2: '#ff9a4a', gem: '#ff3b1f', bg: 'rgba(20,8,6,.9)', glass: 'radial-gradient(circle at 50% 30%,#4a1810,#120504 72%)', ring: 'conic-gradient(from 180deg,#2a0a04,#ff8a3a,#7a1a08,#ffd27a,#7a1a08,#ff8a3a,#2a0a04)', ic: '#ffe2b8', glow: '#ff6a2a', hp: ['#ff9a5a', '#e0281a', '#5a0804'], mp: ['#8fd2ff', '#1d68e0', '#0a2563'], text: '#ffe2b8', title: '#ffb86a', atk: 'radial-gradient(circle at 50% 30%,#d2361a,#4a0a04 72%)', acc: '#ff8a3a', acc2: '#ffd27a', accInk: '#2a0a04' },
  arcano: { n: () => L2('Arcano Neón', 'Arcane Neon'), d: () => L2('Morado, cian y brillo mágico', 'Purple, cyan and magic glow'), m1: '#3a1a6a', m2: '#c89bff', gem: '#3ff2ff', bg: 'rgba(12,6,28,.88)', glass: 'radial-gradient(circle at 50% 30%,#3a1d63,#0b0518 72%)', ring: 'conic-gradient(from 0deg,#2bf0ff,#a24bff,#ff4bd8,#a24bff,#2bf0ff)', ic: '#e8fbff', glow: '#3ff2ff', hp: ['#ff8ad8', '#e0237f', '#560a35'], mp: ['#8afcff', '#18a8ff', '#06306b'], text: '#e8fbff', title: '#a8f8ff', atk: 'radial-gradient(circle at 50% 30%,#a23bff,#2a0a58 72%)', acc: '#a24bff', acc2: '#3ff2ff', accInk: '#fff' } };
function uitCss(t) { const F = uitFrame(t.m1, t.m2, t.gem, t.bg, t.flat), dark = '#0d0e09';
  const ring = t.flat ? `0 0 0 2px ${dark},0 0 0 5px #5a5c48,0 0 0 6.5px ${dark}` : `0 0 0 2px #000`;
  return `
 .bar{height:1.1em!important;border:none!important;border-radius:${t.flat ? '4px' : '.55em'}!important;background:linear-gradient(#05040a,#1a1424)!important;box-shadow:0 0 0 2px ${t.m1},0 0 0 3.5px ${t.m2},0 0 0 5px #000,0 4px 10px rgba(0,0,0,.5),inset 0 2px 4px rgba(0,0,0,.8)!important;overflow:hidden}
 .bar.hp i{background:linear-gradient(${t.hp[0]},${t.hp[1]} 55%,${t.hp[2]})!important}.bar.mp i{background:linear-gradient(${t.mp[0]},${t.mp[1]} 55%,${t.mp[2]})!important}
 #hud .bar.hp::after,#hud .bar.mp::after{content:'';position:absolute;inset:2px 6px auto 6px;height:35%;border-radius:.4em;background:linear-gradient(rgba(255,255,255,.45),rgba(255,255,255,0));pointer-events:none}
 #hud .bar.xp{height:.55em!important;box-shadow:0 0 0 1.5px ${t.m1},0 0 0 2.5px ${t.m2},0 0 0 3.5px #000!important;background:#000!important}
 .bar.xp i{background:linear-gradient(90deg,${t.gem},#fff)!important;box-shadow:0 0 8px ${t.gem}}
 #hpT,#mpT{color:#fff!important;text-shadow:0 0 4px #000,0 1px 0 #000!important;font-weight:700}
 #tl{gap:.8em!important}#tl .pframe{border-radius:${t.flat ? '10px' : '50%'}!important;padding:${t.flat ? 3 : 4}px!important;background:${t.ring}!important;border:none!important;outline:none!important;box-shadow:${t.flat ? ring : `0 0 0 2px #000,0 0 16px ${t.glow}88`},0 4px 10px rgba(0,0,0,.6)!important}
 #pcv{border-radius:${t.flat ? '7px' : '50%'}!important;background:${t.glass}!important}
 .lvtag{background:linear-gradient(${t.acc2},${t.acc})!important;color:${t.accInk}!important;border:none!important;border-radius:.4em!important;box-shadow:0 0 0 1.5px #000${t.glow ? `,0 0 10px ${t.glow}aa` : ''}!important;text-shadow:none!important;font-weight:800}
 #tracker{border:11px solid transparent!important;border-image:${F} 22 fill / 11px / 0 stretch!important;background:none!important;padding:0 .3em!important;max-width:21em!important}
 #tracker *{color:${t.text}!important;text-shadow:0 1px 0 #000!important}#trT{color:${t.title}!important}
 .bitbtn,#bHub{border:10px solid transparent!important;border-image:${F} 22 fill / 10px / 0 stretch!important;background:none!important;box-shadow:none!important;color:${t.text}!important;padding:0 .25em!important}
 #goldbox,#zone{background:${t.bg}!important;color:${t.title}!important;border-radius:${t.flat ? '4px' : '99px'}!important;box-shadow:0 0 0 1.5px ${t.m2},0 0 0 3px #000${t.glow ? `,0 0 10px ${t.glow}66` : ''}!important}
 #goldbox{right:calc(10.8em + env(safe-area-inset-right,0px))!important}
 #mmwrap{border:none!important;overflow:visible!important;border-radius:${t.flat ? '12px' : '50%'}!important;box-shadow:${t.flat ? `0 0 0 3px ${dark},0 0 0 7px #5a5c48,0 0 0 9px ${dark}` : '0 0 0 3px #000'}!important}
 ${t.flat ? '#mm{border-radius:9px}' : `#mmwrap::before{content:'';position:absolute;inset:-9px;border-radius:50%;background:${t.ring};z-index:-1;box-shadow:0 0 18px ${t.glow}88}#mm{border-radius:50%}`}
 .rb{background:${t.glass}!important;border:none!important;box-shadow:${ring},0 6px 14px rgba(0,0,0,.55),inset 0 2px 6px rgba(255,255,255,.12)!important;overflow:visible}
 ${t.flat ? '' : `.rb::before{content:'';position:absolute;inset:-5px;border-radius:50%;background:${t.ring};z-index:-1;box-shadow:0 0 12px ${t.glow}66;pointer-events:none}.rb::after{content:'';position:absolute;inset:6% 18% 55% 18%;border-radius:50%;background:linear-gradient(rgba(255,255,255,.3),rgba(255,255,255,0));pointer-events:none}#bAtk::before{inset:-8px!important;box-shadow:0 0 22px ${t.glow}!important}`}
 #bAtk{background:${t.atk}!important}
 .hb{border:none!important;border-radius:.6em!important;background:${t.glass}!important;box-shadow:0 0 0 2px ${t.m1},0 0 0 3.5px ${t.m2},0 0 0 5px #000,inset 0 2px 6px rgba(255,255,255,.08)!important}
 #hotbar{padding:7px 10px!important;border-radius:1em;background:linear-gradient(${t.bg},rgba(0,0,0,.9));box-shadow:0 0 0 2px ${t.m1},0 0 0 3.5px ${t.m2},0 0 0 5px #000${t.glow ? `,0 0 18px ${t.glow}44` : ''}}
 #joy{border:none!important;background:radial-gradient(circle,rgba(0,0,0,.12) 0 54%,rgba(0,0,0,.45) 56%)!important;box-shadow:0 0 0 3px ${t.m2}99,0 0 0 5px #0008${t.glow ? `,0 0 20px ${t.glow}44` : ''}!important}
 #knob{background:${t.flat ? `radial-gradient(circle at 40% 30%,${t.acc2},#5a7a06 75%)` : t.ring}!important;border:3px solid #000!important;box-shadow:${t.glow ? `0 0 14px ${t.glow},` : ''}inset 0 3px 6px rgba(255,255,255,.35)!important}
 /* ventanas */
 #panel .frame,.modal .frame,.modal>div:not(.frame)>.frame{border:14px solid transparent!important;border-image:${F} 22 fill / 14px / 0 stretch!important;background:none!important;box-shadow:0 10px 30px rgba(0,0,0,.5)!important}
 #panel h2,#panel h3,.modal h2,.modal h3{color:${t.title}!important;text-shadow:0 2px 0 #000${t.glow ? `,0 0 10px ${t.glow}55` : ''}!important}
 .btn{border:none!important;border-radius:.45em!important;background:linear-gradient(${t.m2}33,${t.m1})!important;box-shadow:0 0 0 1.5px ${t.m2}99,0 0 0 3px #000,inset 0 1px 0 rgba(255,255,255,.15)!important;color:${t.text}!important}
 .btn.gold{background:linear-gradient(${t.acc2},${t.acc} 55%,${t.m1})!important;color:${t.accInk}!important;font-weight:800;box-shadow:0 0 0 2px #000,inset 0 1px 0 rgba(255,255,255,.6),0 3px 0 rgba(0,0,0,.5)!important;text-shadow:none!important}
 .chip{border:1px solid #000!important;background:linear-gradient(${t.m2}22,${t.m1}cc)!important;color:${t.text}!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.12)}
 .chip.on,#ptabs .tab.on{background:linear-gradient(${t.acc2},${t.acc})!important;color:${t.accInk}!important;box-shadow:0 0 10px ${t.acc}88!important;border-color:#000!important}
 .slot{border:2px solid #000!important;border-radius:.5em!important;background:${t.glass}!important;box-shadow:inset 0 0 0 1px ${t.m2}55,inset 0 2px 6px rgba(0,0,0,.7)!important}
 .slot.sel{box-shadow:inset 0 0 0 2px ${t.acc2},0 0 10px ${t.acc}99!important}
 #panel{background:radial-gradient(ellipse at 50% 0,${t.m1}cc,#06050a 70%)!important}`; }
function uitCur() { const k = SETTINGS.uiTheme; return Object.hasOwn(UIT, k) ? k : 'clasica'; }
const UIT_BTN = { bAtk: 'sword', bDash: 'run', bBlk: 'shield', bBld: 'hammer', bEmo: 'smile' };
function uitApply() { const k = uitCur(), t = k === 'albor' ? null : UIT[k]; let st = document.getElementById('uitCss');
  // Albor pone su símbolo DESPUÉS de devolver los botones originales (antes se borraba al restaurar y el dash quedaba vacío)
  if (!t) { if (st) st.remove(); for (const id in UIT_BTN) { const b = document.getElementById(id); if (b && b.dataset.uitO != null) { b.innerHTML = b.dataset.uitO; delete b.dataset.uitO; delete b.dataset.uit; } } uitAlborApply(k === 'albor'); return; }
  uitAlborApply(false);
  if (!st) { st = document.createElement('style'); st.id = 'uitCss'; document.head.appendChild(st); } if (st.dataset.k !== k) { st.textContent = uitCss(t); st.dataset.k = k; }
  for (const id in UIT_BTN) { const b = document.getElementById(id); if (!b || (b.dataset.uit === k && b.querySelector('svg[data-uit]'))) continue; if (b.dataset.uitO == null) b.dataset.uitO = b.innerHTML;
    b.dataset.uit = k; b.innerHTML = uitSvg(UIT_BTN[id], id === 'bAtk' && t.icAtk ? t.icAtk : t.ic, t.glow).replace('<svg ', '<svg data-uit="1" '); } }
V33_TICKS.push(() => { const T_ = V33_TICKS._uit = (V33_TICKS._uit || 0) + 1; if (T_ % 20 === 1) uitApply(); });
setTimeout(() => { try { uitApply(); } catch (e) { } }, 0);

function uitOptions() {
  return [['clasica', L2('Clásica', 'Classic'), L2('La de siempre', 'The usual one')],
    ...Object.keys(UIT).map(k => [k, UIT[k].n(), UIT[k].d()])];
}
function uitSet(k) {
  if (k !== 'clasica' && !Object.hasOwn(UIT, k)) return;
  SETTINGS.uiTheme = k;
  saveSettings();
  uitApply();
}
function uitCreateHTML() {
  const current = uitCur();
  return `<label class="cc-interface" for="ccUiTheme"><span>${L2('¿Qué interfaz prefieres?', 'Which interface do you prefer?')}</span>
    <select id="ccUiTheme">${uitOptions().map(([k, n]) => `<option value="${k}" ${k === current ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
    <small class="cc-interface-hint">${L2('Puedes cambiarla después en Ajustes › Interfaz.', 'You can change this later in Settings › Interface.')}</small>`;
}

// Opciones › Interfaz
hookAfter('renderOpts', (_r, B) => { if (!B || !B.querySelector || B.querySelector('#oUit')) return; const fr = B.querySelector('.frame.opts') || B.querySelector('.frame'); if (!fr) return;
  const sec = document.createElement('div'); sec.id = 'oUit';
  const opts = uitOptions();
  sec.innerHTML = `<h3>${L2('Interfaz', 'Interface')}</h3><div class="row wrap" style="gap:.4em">${opts.map(([k, n, d]) => `<button class="btn ${uitCur() === k ? 'gold' : ''}" data-uit="${k}" aria-pressed="${uitCur() === k}" title="${esc(d)}">${esc(n)}</button>`).join('')}</div><p class="hint">${L2('Cambia el aspecto de botones, barras y ventanas. Se guarda en este móvil.', 'Changes the look of buttons, bars and windows. Saved on this phone.')}</p>`;
  fr.insertBefore(sec, fr.firstChild);
  sec.querySelectorAll('[data-uit]').forEach(b => b.onclick = () => { uitSet(b.dataset.uit); sfx('ui'); renderPanel(); }); });

// ---------- tema Dofus: ficha de Características + Inventario (en vez del inventario de lista) ----------
let UIT_BYPASS = false, UIT_CAT = 'all';
const UIT_CATS = [['all', '∞'], ['eq', '⚔️'], ['cons', '🧪'], ['mat', '🌿'], ['quest', '🔑'], ['tool', '🪓']];
function uitCatOk(I, c) { if (!I) return false; if (c === 'all') return true; if (c === 'eq') return !!I.slot; if (c === 'tool') return I.t === 'tool'; return I.t === c; }
function uitFicha() { const P = G.P, S = P.S, t = UIT.dofus; closePanel(); G.paused = true; let el = document.getElementById('uitFicha'); if (el) el.remove();
  el = document.createElement('div'); el.id = 'uitFicha'; el.className = 'uitF';
  const eqS = (slot, ic, lab) => { const s = P.equip[slot], I = s && ITEMS[s.id]; return `<button class="uslot ${I ? 'on' : ''}" data-eq="${slot}" title="${esc(lab)}">${I ? iconHTML(I.icon, 32) : uitSvg(ic, '#d8d4c0', '', '58%')}</button>`; };
  const row = (v, emo, n, k) => `<div class="urow"><b>${v}</b><span class="uem">${emo}</span><span>${n}</span>${k && P.apts ? `<button class="uplus" data-a="${k}">+</button>` : ''}</div>`;
  const items = []; P.inv.forEach((s, i) => { if (s && uitCatOk(ITEMS[s.id], UIT_CAT)) items.push([s, i]); });
  const xp = P.lv >= MAXLV ? 1 : Math.min(1, (P.xp || 0) / Math.max(1, xpToNext(P.lv)));
  el.innerHTML = `<div class="uwin ul"><div class="uttl">${L2('Características', 'Characteristics')}</div>
   <div class="uin uhead"><div class="uport"><canvas id="uitPort" width="96" height="96"></canvas><span>${L2('Nivel', 'Level')} ${P.lv}</span></div><div><div class="unm">${esc(P.name)}</div><div class="ucl">${esc(CLASSES[P.cls].n)}</div><div class="umut">${esc((($('#zone') || {}).textContent || '').split('·').pop().trim())}</div></div></div>
   <div class="ubadge"><span>🏆</span><div>${L2('PODER DE COMBATE', 'COMBAT POWER')}<b>${fmt(Math.round(S.power || 0))}</b></div></div>
   <div class="uin">${row(fmt(Math.round(S.maxhp)), '❤️', L2('Vida', 'HP'))}${row(fmt(Math.round(S.maxmp)), '🔷', L2('Maná', 'MP'))}${row(fmt(Math.round(S.atk)), '⚔️', L2('Ataque', 'Attack'))}${row(fmt(Math.round(S.def)), '🛡️', L2('Defensa', 'Defense'))}${row((S.crit || 0).toFixed(1) + '%', '🎯', L2('Crítico', 'Critical'))}${row(Math.round(S.spd), '💨', L2('Velocidad', 'Speed'))}</div>
   <div class="uin">${P.apts ? `<div class="umut" style="text-align:center;color:${t.acc2}">${P.apts} ${L2('puntos para repartir', 'points to spend')}</div>` : ''}${row(P.attr.str, '💪', L2('Fuerza', 'Strength'), 'str')}${row(P.attr.int, '🔮', L2('Inteligencia', 'Intelligence'), 'int')}${row(P.attr.dex, '🏹', L2('Destreza', 'Dexterity'), 'dex')}${row(P.attr.vit, '💚', L2('Vitalidad', 'Vitality'), 'vit')}</div>
   <div class="uin"><div class="uxp"><span>${L2('Experiencia', 'Experience')}</span><div class="ubar" style="--c:#5ae0ff"><i style="width:${(xp * 100).toFixed(1)}%"></i></div></div></div>
   <div class="ubtns"><button class="ubtn" data-go="skills">${L2('Habilidades', 'Skills')}</button><button class="ubtn" data-go="char">${L2('Detalles', 'Details')}</button></div></div>
  <div class="uwin ur"><div class="uttl">${L2('Inventario', 'Inventory')}</div><button class="ux" id="uitX">✕</button>
   <div class="ubody"><div class="uin uchar"><div class="ucol">${eqS('neck', 'neck', L2('Amuleto', 'Amulet'))}${eqS('acc', 'ring', L2('Anillo', 'Ring'))}${eqS('head', 'head', L2('Casco', 'Helmet'))}${eqS('body', 'body', L2('Armadura', 'Armor'))}</div>
     <div class="ustage"><canvas id="uitBig"></canvas><div class="uped"></div></div>
     <div class="ucol">${eqS('weapon', 'sword', L2('Arma', 'Weapon'))}${eqS('legs', 'legs', L2('Grebas', 'Greaves'))}${eqS('feet', 'feet', L2('Botas', 'Boots'))}</div></div>
    <div class="uin ubag"><div class="utabs">${UIT_CATS.map(([k, e]) => `<button class="${UIT_CAT === k ? 'on' : ''}" data-cat="${k}">${e}</button>`).join('')}</div>
     <div class="ugrid">${items.map(([s, i]) => `<button class="uslot" data-i="${i}">${iconHTML(ITEMS[s.id].icon, 32)}${(s.q || 1) > 1 ? `<em>${s.q}</em>` : ''}</button>`).join('')}${items.length ? '' : `<p class="umut">${L2('Nada en esta categoría.', 'Nothing in this category.')}</p>`}</div>
     <div class="ufoot"><span>${P.inv.filter(Boolean).length} / ${INV_MAX}</span><span>${fmt(P.gold)} ${L2('oro', 'gold')}</span></div>
     <button class="ubtn sm" data-go="inv">${L2('Vista de lista', 'List view')}</button></div></div></div>`;
  document.body.appendChild(el);
  try { drawPortrait(el.querySelector('#uitPort'), playerAtlas(P)); } catch (e) { }
  try { const A = playerAtlas(P), cv = el.querySelector('#uitBig'); if (A.grande) A.grande(cv); else { const hd = typeof hdEnsure === 'function' && HDS > 1 && A.hdL && hdEnsure(A, A.idx.idle, 0, true), k = hd ? 2 : 1; cv.width = A.fw * k; cv.height = A.fh * k; const x = cv.getContext('2d'); x.imageSmoothingEnabled = false;
    x.drawImage(hd ? A.hd : A.img, A.idx.idle * A.fw * k, 0, A.fw * k, A.fh * k, 0, 0, cv.width, cv.height); } } catch (e) { }
  const close = () => { el.remove(); G.paused = !$('#panel').hidden || !$('#modal').hidden || !$('#dialog').hidden; };
  el.querySelector('#uitX').onclick = () => { close(); sfx('ui'); };
  el.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { UIT_CAT = b.dataset.cat; uitFicha(); sfx('ui'); });
  el.querySelectorAll('.ugrid [data-i]').forEach(b => b.onclick = () => { close(); invSel = +b.dataset.i; invFilter = 'all'; UIT_BYPASS = true; openPanel('inv'); UIT_BYPASS = false; });
  el.querySelectorAll('[data-eq]').forEach(b => b.onclick = () => { close(); eqSel = b.dataset.eq; UIT_BYPASS = true; openPanel('char'); UIT_BYPASS = false; });
  el.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { close(); UIT_BYPASS = true; openPanel(b.dataset.go); UIT_BYPASS = false; });
  el.querySelectorAll('.uplus').forEach(b => b.onclick = () => { if (P.apts <= 0) return; P.attr[b.dataset.a]++; P.apts--; calcStats(P); sfx('ui'); uiDirty.hud = true; uitFicha(); }); }
hookBefore('openPanel', tab => { if (UIT_BYPASS || uitCur() !== 'dofus' || tab !== 'inv' || !G.P || G.P.dead) return; try { uitFicha(); } catch (e) { errOnce('ficha dofus', e); return; } return HOOK_SKIP; });
{ const st = document.createElement('style'); const t = UIT.dofus, F = uitFrame(t.m1, t.m2, t.gem, t.bg, 1); st.textContent = `
 .uitF{position:fixed;inset:0;z-index:60;display:flex;gap:1.2%;padding:calc(1.2% + env(safe-area-inset-top,0px)) max(1.2%,env(safe-area-inset-right,0px)) calc(1.2% + env(safe-area-inset-bottom,0px)) max(1.2%,env(safe-area-inset-left,0px));background:rgba(0,0,0,.45);font-family:'Trebuchet MS',Verdana,sans-serif;color:#e8e4d0;font-size:clamp(11px,1.55vh + .2vw,16px)}
 .uwin{position:relative;display:flex;flex-direction:column;gap:.45em;border:16px solid transparent;border-image:${F} 22 fill / 16px / 0 stretch;box-shadow:0 10px 40px rgba(0,0,0,.6);min-height:0}
 .uwin.ul{flex:0 0 32%;overflow:auto}.uwin.ul .uttl{position:sticky;top:-10px;z-index:3}.uwin.ul .urow{min-height:1.6em;margin:.12em 0}.uwin.ur{flex:1;min-width:0}
 .uttl{margin:-10px -6px 0;padding:.3em 0;text-align:center;font:900 1.3em 'Trebuchet MS',sans-serif;color:#ffd23a;text-transform:uppercase;letter-spacing:.03em;text-shadow:0 2px 0 #000,0 0 10px rgba(255,210,58,.3);background:linear-gradient(#3a3c2e,#22241a);border-bottom:2px solid #0d0e09;box-shadow:inset 0 1px 0 #6e7058;border-radius:4px}
 .ux{position:absolute;right:2px;top:-8px;background:none;border:0;font:900 1.5em sans-serif;color:#d8d4c0;text-shadow:0 2px 0 #000;padding:.2em .4em}
 .uin{background:linear-gradient(#1e2018,#16170f);border:2px solid #0d0e09;box-shadow:inset 0 0 0 1px #4a4c3a;border-radius:6px;padding:.45em}
 .uhead{display:flex;gap:.8em;align-items:center}.uport{position:relative;width:5.4em;height:5.4em;border-radius:8px;overflow:hidden;background:radial-gradient(circle at 50% 35%,#2e3024,#141510 75%);box-shadow:inset 0 0 0 1px #4a4c3a;border:2px solid #0d0e09;flex:none}
 .uport canvas{width:100%;height:100%;image-rendering:pixelated}.uport span{position:absolute;left:4px;right:4px;bottom:2px;text-align:center;font:800 .75em sans-serif;background:linear-gradient(#4a4c3a,#22241a);border:1px solid #0d0e09;border-radius:4px;color:#fff}
 .unm{font:800 1.15em sans-serif}.ucl{color:#d8ff5a;font-weight:700}.umut{color:#a8a690;font-size:.85em}
 .ubadge{display:flex;align-items:center;gap:.6em;padding:.4em 1em;border-radius:10px;background:linear-gradient(#ffe46a,#e2a910 60%,#a86a04);color:#3a2000;box-shadow:0 0 0 2px #0d0e09,inset 0 2px 0 rgba(255,255,255,.6),0 4px 0 #5a3a04;font:900 .9em 'Trebuchet MS',sans-serif}
 .ubadge>span{font-size:1.9em}.ubadge div{flex:1;text-align:center}.ubadge b{display:block;font-size:1.5em}
 .urow{display:flex;align-items:center;gap:.5em;min-height:1.9em;padding:0 .6em;margin:.2em 0;background:linear-gradient(#26281e,#1b1c15);border:1px solid #0d0e09;box-shadow:inset 0 1px 0 #3a3c2e;border-radius:4px}
 .urow b{min-width:3.2em;text-align:right;color:#fff}.uem{width:1.4em;text-align:center}
 .uplus{margin-left:auto;width:1.5em;height:1.5em;border-radius:4px;border:0;background:linear-gradient(#d8ff5a,#7aa010);color:#1a2004;font:900 1.1em/1 sans-serif;box-shadow:0 0 0 1px #0d0e09,inset 0 1px 0 rgba(255,255,255,.6)}
 .uxp{display:flex;align-items:center;gap:.6em;font-size:.85em}.ubar{flex:1;height:.8em;border-radius:2px;background:#0b0c08;border:1px solid #0d0e09;overflow:hidden;box-shadow:inset 0 0 0 1px #3a3c2e}.ubar i{display:block;height:100%;background:repeating-linear-gradient(90deg,var(--c) 0 calc(25% - 2px),#0b0c08 calc(25% - 2px) 25%)}
 .ubtns{display:flex;gap:.6em;justify-content:center;margin-top:auto}.ubtn{padding:.45em 1.1em;border:0;border-radius:5px;font:800 1em 'Trebuchet MS',sans-serif;color:#1a2004;background:linear-gradient(#d8ff5a,#b8e02a 50%,#86ac10);box-shadow:0 0 0 2px #0d0e09,inset 0 1px 0 rgba(255,255,255,.7),0 3px 0 #3a4a08}.ubtn.sm{font-size:.8em;padding:.3em .8em;align-self:center}
 .ubody{display:flex;gap:.7em;flex:1;min-height:0}.uchar{flex:1;display:flex;justify-content:space-between;gap:.4em;background:radial-gradient(ellipse at 50% 45%,#3a3c2c,#16170f 70%)}
 .ucol{display:flex;flex-direction:column;gap:.45em;justify-content:center}
 .uslot{position:relative;width:3.4em;height:3.4em;display:grid;place-items:center;padding:0;border-radius:8px;background:radial-gradient(circle at 50% 35%,#2e3024,#141510 75%);border:2px solid #0d0e09;box-shadow:inset 0 0 0 1px #4a4c3a,inset 0 2px 6px rgba(0,0,0,.7)}
 .ugrid .uslot .ico{transform:none}.uslot.on{box-shadow:inset 0 0 0 1px #b8e02a,0 0 8px rgba(184,224,42,.4),inset 0 2px 6px rgba(0,0,0,.6)}.uslot .ico{transform:scale(1.3);image-rendering:pixelated}.uslot svg{opacity:.3}
 .uslot em{position:absolute;right:3px;bottom:1px;font:800 .75em sans-serif;font-style:normal;color:#fff;text-shadow:0 1px 0 #000}
 .ustage{flex:1;position:relative;display:grid;place-items:center;min-width:0}.ustage canvas{position:relative;z-index:2;height:min(78%,22em);image-rendering:pixelated;filter:drop-shadow(0 10px 8px rgba(0,0,0,.6))}
 .uped{position:absolute;left:12%;right:12%;bottom:8%;height:16%;border-radius:50%;background:radial-gradient(ellipse,#8a8c70,#3a3c2c 60%,#1a1b14);box-shadow:0 0 0 3px #0d0e09,0 0 0 5px #5a5c48,0 0 0 6px #0d0e09,0 10px 14px rgba(0,0,0,.6);z-index:1}
 .ubag{width:min(48%,22em);display:flex;flex-direction:column;gap:.4em;min-height:0}.utabs{display:flex;gap:3px}.utabs button{flex:1;height:2em;border:1px solid #0d0e09;border-radius:5px 5px 0 0;background:linear-gradient(#3a3c2e,#22241a);font-size:1em;padding:0}.utabs button.on{background:linear-gradient(#d8ff5a,#b8e02a);box-shadow:0 0 10px rgba(184,224,42,.5)}
 .ugrid{flex:1;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(3.1em,1fr));gap:.3em;align-content:start}.ugrid .uslot{width:100%;height:auto;aspect-ratio:1}
 .ufoot{display:flex;justify-content:space-between;font:800 .95em sans-serif;color:#ffd23a}
 @media (orientation:portrait){.uitF{flex-direction:column}.uwin.ul{flex:0 0 auto;max-height:42%}.ubody{flex-direction:column}.ubag{width:auto;flex:1}}`; document.head.appendChild(st); }
