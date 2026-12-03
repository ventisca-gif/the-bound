// ================= 7.28: armario nuevo + iconos nuevos del asesino =================
// Iconos: 21 dibujos 16x16 hechos a mano, uno distinto por habilidad del asesino (antes se repetían).
// Armario: vista previa grande, pestañas con dibujo, cuadrícula de prendas con su miniatura (también las que aún no
// tienes: se ven en gris y puedes probártelas), filtros Todo / Tengo / Me falta, buscador y conjuntos.
// Auras, Cara, Títulos, Bailes y Estilista siguen usando su código de siempre; solo cambia la barra de pestañas.
const ASK_PAL = {"k":"#140c18","p":"#2a1640","q":"#4a2a70","r":"#7a40c0","s":"#b080ff","t":"#e8d8ff","A":"#5a0a14","B":"#a01828","C":"#e03040","D":"#ff9090","g":"#1e4a18","h":"#3a8a2a","i":"#6ae04a","j":"#d0ff9a","m":"#4a5060","n":"#8890a0","o":"#d0d6e0","w":"#ffffff","b":"#4a2a14","c":"#8a5a2a","y":"#ffd040","z":"#a07a20","u":"#ece2c8","v":"#a89878","e":"#1a1020","F":"#ff8a30","G":"#ffd27a","H":"#c04a20"};
const ASK_ART = {
  "s1": "............................kkk............kwok...........kwonk....q.....kwonk....qr....kwonk....qrs...kwonk.....qrs..kwonk......qrs.kwonk........qrkwonk..........kyonk..........kyzyk..........kbck.k.........kbck............kbk..............k..............",
  "s2": ".......k..............kyk.........k...kyk...k....kyk.kywyk.kyk....kykywwwykyk......kywwCwwyk....kkkywwCCCwwykkk.kyyywCCDCCwyyyk.kkkywwCCCwwykkk....kywwCwwyk......kykywwwykyk....kyk.kywyk.kyk....k...kyk...k.........kyk..............k........................",
  "s3": ".....kkkkk..........kqqqqqk........kqrrrrrqk......kqrpppppr.k.....kqpeeeeep......kqrpesepsep.k...kqrpeeeeep......kqrppeeepp..k...kqrrppppp.......kqqrrrrr.r.k.....kqqrr.r.r.......kqr.r...r..k.....k.r..r............r....r........r....r.......................",
  "s4": ".....kCCCk.........kCC...CCk......kC..kkk..Ck....kC..kuuuk..Ck...C..kuuuuuk..C..kC.kuukukuuk.Ck.C..kukkukkuk..C.CCCkuuuvuuukCCC.C...kuuuuuk...C.kC...kukuk...Ck..C...kvkvk...C...kC...kkk...Ck....kC.......Ck......kCC...CCk.........kCCCk......................",
  "s13": "......kk.............kbbk............kcbk...........kyzzyk.........kkonnokk.........kowonk..........kowonk.....C....kowonk....CD....kowonk...CDk....kowonk..CDk.....kowonk.CDk......kowonkCDk........kwokCDk.........kwkCDk...........kBBk...........BBAABB.....",
  "s14": ".....tsssst........ts......st.....s...kk....s....s...ksrk....t...s...krrk....t..t...kkrrkk....t.s..ksrrrrsk...t.s....krrk.....t.s...krrrrk....t..t..kr..rk...s...t..kr..rk...s....t.kk..kk..s......t.......st.......ttsssst.....................................",
  "s19": "k..............k.ts..........st...ts...kk...st.....tr.krrk.rt.......trrsstrt.........rsttsr.........krtwwtrk.......krstwwtsrk.......krtwwtrk.........rsttsr.........trrsstrt.......tr.krrk.rt.....ts...kk...st...ts..........st.k..............k................",
  "s5": ".............kk.............kjik...........kjihk..........kjihk..........kwihk..........kwohk..........kwonk..........kwonk..........kwonk........k.kyonk........kykyzyk..........kbckk.....k....kbck......kik..kbck.......kik..kbk.......kijik..k.........kik..",
  "s6": ".....................kkkk...........khiihk.kkk....kkhijjihkhihk..khhiijjiihiiihkkhiiikkkkiiiiihkkhiikuuuukiiihk.khiikukuukiihhk..khikuuuukihhk....khhkukkhhhk......kkkkkkkkk........h..i..h........i..h..i...h.......i...h.i......h....i........................",
  "s7": "..........kk.............kjjk...........kjiijk....kk...kjiiiijk...kok....kiik.....kok....kiik....konok...kiik....kwhik.....k....kwhjiik.........khijiihk........khiijiik........khiiiiik........kghiihhk.........kgghhk...........kkkk..........................",
  "s8": "..kk....kk....kk.kwk...kwk...kwk.kok...kok...kok.kok..kok...kok..kok..kok..kok..kok..kok..kok...kok..kok.kok....kok.kok.kok.....kyk.kok.kok.....kzk.kyk.kyk.....kck.kzk.kzk.....kbk.kck.kck......k..kbk.kbk..........k...k..........n..n..n........n..n..n......",
  "s15": "....kkkkk..........kmmmmmk........kmnnnnnmk.......kmkkmkkmk.......kkjikjikk.......kmkkmkkmkk......kmmmmmmmvuk......kmmmmvuuuuk......kmmvuuuuuvk......kvuuuuvvvk.......kvvvvkkk.........kkkk.......i.........h....ih..h...i..ih....h.iih..ih..h......h........i..",
  "s16": ".....kkkkk.........kkhiiihkk......khiikkkiihk....khik.....kihk...kik..rrr..kik..kik..r...r..kik.kik.r..s..r.kik.kik.r.sts.r.kik.kik.r..s.r..kik.kik..r..rr..ki...kik..rr...kik...khik.....kik.....khiikkkiik.......kkhiiihk..........kkkk.......................",
  "s9": ".....nnoon.........nn..kwk........n....kok...o...n.....kok....n..n.....kyk....n.n......kck.....no......kkk.....oo.ttt........o.oo.o........ttt.on.....kkk......n.n....kck.....n..n....kyk.....n...o...kok....n........kok..nn.........kwk.nn...........k.on.....",
  "s10": "....................p.....kk.......pqp...ksrk......pqp...kssk.......p...kkrrk.....ppqp..ksrrsk...p.qq.pkk.rrk.k....pqp....rrsk.....p.p...rk.rk....p...p..rk..rk...p...p.rk...rk..pp...pkkk...kkk.................o.oo.o...........o..o.o........................",
  "s11": ".........kk.........kk..kwwk.......kbbk.kwowk......kbck..kwowk.....kbck...kwonk....kbck..kwonk.....kbck.kwonk......kbcck.kkk......kbbccck........kbbbccccck.....kbbbbbcccbck....kkkkkkkkkkkk.....................n.nnn.n..........nn.n.nn.......................",
  "s12": ".k...k.....k......kD..kD....kD.....kDC.kDC...kDC....kDC.kDC...kC.....kC..kC....kk.....k...k......kD.....k.....k...kDC....kD....D...kDC....kDC..C....kC.....kDC.k.....k......kC...k.....k.....k....kD....kD.........kDC...kDC........kC....kC.........k.....k....",
  "s17": ".....kkkkk.........kkqrrrqkk......kqrsssssrqk....kqrsttttts.qk...kqstpppptsrqk..kqrstpeeeptsrqk.kqrtpeeeeeptrqk.kqrtpeeeeeptrqk.kqrstpeeeptsrqk..kqstpppptsrqk...kqrsttttts.qk....kqrsssssrqk......kkqrrrqkk.........kkkkk........rr.....rr......rr.....rr......",
  "s18": ".....kk.............ktsk.........pp.kssk.pp.....pqqpkssk.pqqp...pqqkkssk.kpqqp...pkssssssk.p....pqqpkssk.pqqp....pqqkssskpqqp....pqkstkskpqp....pq.ksk.skk.qp...p..ksk..sk..p.....kkk...kkk.......................r...s...r......r.s.r.s.r.s....................",
  "ev_s1": "..........kkGk..........kkGFk..........kGFFk..........kGFHk..........kGFHk..........kGFHk..........kGFHk..........kGFHk..rrrr.....kFHk..rFFFFr...kGHk..rFGGGGFr..kFk..rFGwwwGFr..kHk.rrrrrrrrrrr..k..qqqqqqqqqqq.....pppppppppp.........qqqq....................",
  "ev_s2": "..........kkk............ksssk...........kstsk............kssk.........q...kk.........qrq.............qrq...kkk........q...ksssk...........kstsk...p.......kssk...pqp.......kk....pqp..............p............pp..............pqp..............p..............",
};
for (const id in ASK_ART) if (SK[id]) SK[id].icon = ['ask', id];
hookAround('genIcon', (next, spec) => {
  if (!spec || spec[0] !== 'ask' || !ASK_ART[spec[1]]) return next(spec);
  const p = new Pix(16, 16), s = ASK_ART[spec[1]];
  for (let i = 0; i < 256; i++) { const ch = s[i]; if (ch !== '.' && ASK_PAL[ch]) p.set(i % 16, i >> 4, C(ASK_PAL[ch])); }
  return p;
});

// ---------- armario ----------
const W28 = { filt: 'all', sel: null, q: '', sets: false };
const W28_TABS = [['head', '🎩', 'Cabeza', 'Head'], ['body', '👕', 'Torso', 'Torso'], ['legs', '👖', 'Piernas', 'Legs'], ['feet', '👢', 'Pies', 'Feet'], ['back', '🎒', 'Espalda', 'Back'],
  ['aura', '✨', 'Auras', 'Auras'], ['fa', '👓', 'Cara', 'Face'], ['tit', '🏷', 'Títulos', 'Titles'], ['dance', '💃', 'Bailes', 'Dances'], ['style', '✂', 'Estilista', 'Stylist']];
const W28_MODES = { aura: 1, fa: 1, tit: 1, dance: 1, style: 1 };
const W28_CROP = { head: [.12, 0, .76, .6], body: [.12, .3, .76, .5], legs: [.15, .5, .7, .5], feet: [.15, .62, .7, .38] };
const W28_TH = new Map(); let W28_Q = [], W28_RUN = false;
function w28Tab() { return wdMode === 'cos' ? wdSlot : wdMode; }
function w28Go(k) {
  W28.sel = null; W28.sets = false; W28.q = '';
  if (W28_MODES[k]) { wdMode = k; if (k === 'aura' && typeof WDA !== 'undefined') WDA.preview = G.P.cosAura; } else { wdMode = 'cos'; wdSlot = k; }
  sfx('ui'); renderPanel();
}
function w28TabsHTML() {
  const t = w28Tab();
  return `<div class="w28tabs">${W28_TABS.map(([k, ic, es, en]) => `<button class="w28tab ${t === k ? 'on' : ''}" data-w28t="${k}"><b>${ic}</b>${L2(es, en)}</button>`).join('')}</div>`;
}
function w28BindTabs(B) { B.querySelectorAll('[data-w28t]').forEach(b => b.onclick = () => w28Go(b.dataset.w28t)); }
// ropa con la que se dibuja la vista previa (la prenda elegida en la ranura actual, aunque no la tengas)
function w28Cos(P, sel, slot) {
  const cos = Object.assign({}, P.cos || {});
  if (sel === '__eq') delete cos[slot]; else if (sel) cos[slot] = sel;
  return cos;
}
function w28Thumb(slot, sel) {
  const P = G.P, app = normApp(P.app), gear = gearTiers(P), cos = w28Cos(P, sel, slot), key = slot + '|' + heroKey(P.cls, app, gear, cos, 1);
  let u = W28_TH.get(key); if (u) return u;
  const A = buildAtlas(heroLook(P.cls, app, gear, cos, { hideHelm: 1 }), ['walk'], drawHero);
  const cr = W28_CROP[slot] || [0, 0, 1, 1], sx = Math.round(A.fw * cr[0]), sy = Math.round(A.fh * cr[1]), sw = Math.round(A.fw * cr[2]), sh = Math.round(A.fh * cr[3]);
  const c = mkCanvas(sw, sh), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(A.img, A.idx.walk * A.fw + sx, sy, sw, sh, 0, 0, sw, sh);
  u = c.toDataURL(); if (W28_TH.size > 500) W28_TH.delete(W28_TH.keys().next().value); W28_TH.set(key, u); return u;
}
// las miniaturas se dibujan pocas a la vez para no trabar el juego
function w28Pump() {
  if (!W28_Q.length) { W28_RUN = false; return; } W28_RUN = true;
  const t0 = performance.now();
  while (W28_Q.length && performance.now() - t0 < 12) { const im = W28_Q.shift(); if (!im.isConnected) continue; try { im.src = w28Thumb(im.dataset.sl, im.dataset.th); } catch (e) { errOnce('w28thumb', e); } }
  setTimeout(w28Pump, 16);
}
function w28List(P, slot) {
  const own = new Set(P.wardrobe || []), q = W28.q.trim().toLowerCase();
  return Object.values(COSM).filter(c => c.slot === slot && (W28.filt === 'all' || (W28.filt === 'own' ? own.has(c.id) : !own.has(c.id))) && (!q || c.n.toLowerCase().includes(q)))
    .sort((a, b) => (own.has(b.id) - own.has(a.id)) || a.n.localeCompare(b.n));
}
function w28GridHTML(P) {
  const slot = wdSlot, own = new Set(P.wardrobe || []), cur = (P.cos || {})[slot] || null, q = W28.q.trim();
  const card = (id, name, ok, mark, on) => `<div role="button" class="w28c ${ok ? '' : 'lock'} ${on ? 'on' : ''} ${W28.sel === id ? 'sel' : ''}" data-w28c="${id}"><img data-sl="${slot}" data-th="${id === '__eq' ? '__eq' : id}" alt=""><span>${esc(name)}</span><i>${mark}</i></div>`;
  let h = '';
  if (W28.filt !== 'miss' && !q) {
    const gearName = P.equip[slot] ? ITEMS[P.equip[slot].id].n : (slot === 'back' ? L2('Según tu clase', 'By your class') : slot === 'head' ? L2('Sin casco', 'No helmet') : L2('Ropa base', 'Base clothes'));
    h += card('__eq', L2('Equipo: ', 'Gear: ') + gearName, 1, !cur ? '⭐' : '', !cur);
    if (slot !== 'back' && slot !== 'head') h += card('base', L2('Mi ropa base', 'My base clothes'), 1, cur === 'base' ? '⭐' : '', cur === 'base');
  }
  const L = w28List(P, slot);
  h += L.map(c => { const o = own.has(c.id); return card(c.id, c.n, o, o ? (cur === c.id ? '⭐' : '✓') : '🔒', cur === c.id); }).join('');
  if (!L.length && (q || W28.filt !== 'all')) h += `<p class="hint">${L2('No hay prendas con ese filtro.', 'No pieces match that filter.')}</p>`;
  return h;
}
function w28Name(id) { return id === '__eq' ? L2('Tu equipo', 'Your gear') : id === 'base' ? L2('Tu ropa base', 'Your base clothes') : COSM[id] ? COSM[id].n : ''; }
function w28Owns(P, id) { return id === '__eq' || id === 'base' || (P.wardrobe || []).includes(id); }
function w28Wear(P, id) {
  P.cos = P.cos || {}; if (id === '__eq') delete P.cos[wdSlot]; else P.cos[wdSlot] = id;
  sfx('equip'); refreshLook(); markDirty(true);
}
function w28Render(B) {
  const P = G.P; P.cos = P.cos || {}; P.wardrobe = P.wardrobe || []; P.app = normApp(P.app);
  if (W28.sel && W28.sel !== '__eq' && W28.sel !== 'base' && (!COSM[W28.sel] || COSM[W28.sel].slot !== wdSlot)) W28.sel = null;
  const slot = wdSlot, own = new Set(P.wardrobe), all = Object.values(COSM).filter(c => c.slot === slot), got = all.filter(c => own.has(c.id)).length;
  const cur = P.cos[slot] || null, sel = W28.sel, has = sel && w28Owns(P, sel), worn = sel && (sel === '__eq' ? !cur : cur === sel);
  const src = sel ? (has ? (worn ? '⭐ ' + L2('Lo llevas puesto', 'You are wearing it') : '✓ ' + L2('Lo tienes · toca «Ponerme»', 'You own it · tap "Wear"')) : '🔒 ' + L2('Se consigue: ', 'How to get: ') + esc((COSM[sel] && COSM[sel].src) || L2('jefes y eventos', 'bosses and events')))
    : L2('Toca una prenda para verla puesta. También las que aún no tienes.', 'Tap a piece to see it on you. Even the ones you don\'t have yet.');
  B.innerHTML = `<div class="wdwrap w28"><div class="frame w28L"><div class="w28prev">${sel ? `<div class="w28try">👁 ${L2('Probando: ', 'Trying on: ')}<b>${esc(w28Name(sel))}</b>${has ? '' : ' · ' + L2('aún no lo tienes', 'you don\'t have it yet')}</div>` : ''}<button class="w28rot" data-w28r="-1" style="left:.3em">⟲</button><canvas id="wdPrev" width="48" height="48"></canvas><button class="w28rot" data-w28r="1" style="right:.3em">⟳</button></div>
    <div class="w28nm">${sel ? esc(w28Name(sel)) : L2('Tu aspecto', 'Your look')}</div><div class="w28src">${src}</div>
    <div class="w28acts">${sel ? (has ? `<button class="w28b g" id="w28wear">${worn ? '✓ ' + L2('Puesto', 'Worn') : L2('Ponerme', 'Wear')}</button>` : `<button class="w28b p" id="w28how">🧭 ${L2('Cómo conseguirlo', 'How to get it')}</button>`) : ''}<button class="w28b" id="w28clr">${L2('Quitar prueba', 'Stop trying')}</button><button class="w28b ${W28.sets ? 'g' : ''}" id="w28sets">💾 ${L2('Conjuntos', 'Outfits')}</button></div>
    ${slot === 'head' ? `<label class="tg w28helm"><input type="checkbox" id="wdHelm" ${P.hideHelm ? 'checked' : ''}> ${L2('Ocultar casco', 'Hide helmet')}</label>` : ''}</div>
    <div class="frame w28R">${w28TabsHTML()}${W28.sets ? `<div class="w28bar"><button class="w28ch" id="w28back">← ${L2('Volver a las prendas', 'Back to the pieces')}</button></div><div class="wdR w28sets"><p class="hint">${L2('Guarda lo que llevas puesto en una percha y póntelo todo de un toque. Aquí también puedes teñir la prenda de esta pestaña.', 'Save what you are wearing on a hanger and put it all on with one tap. You can also dye this tab\'s piece here.')}</p></div>`
      : `<div class="w28bar">${[['all', L2('Todo', 'All')], ['own', L2('Tengo ', 'Owned ') + got], ['miss', L2('Me falta ', 'Missing ') + (all.length - got)]].map(([k, n]) => `<button class="w28ch ${W28.filt === k ? 'on' : ''}" data-w28f="${k}">${n}</button>`).join('')}<input id="w28q" placeholder="🔎 ${L2('Buscar…', 'Search…')}" value="${esc(W28.q)}"><span class="w28cnt">${got}/${all.length} ★</span></div><div class="w28grid">${w28GridHTML(P)}</div>`}</div></div>`;
  w28BindTabs(B);
  const grid = B.querySelector('.w28grid');
  const bindGrid = () => {
    if (!grid) return;
    grid.querySelectorAll('[data-w28c]').forEach(b => b.onclick = () => { const id = b.dataset.w28c; if (W28.sel === id && w28Owns(P, id)) { w28Wear(P, id); renderPanel(); return; } W28.sel = id; wdPrevT = 0; sfx('ui'); renderPanel(); });
    grid.querySelectorAll('img[data-th]').forEach(im => W28_Q.push(im)); if (!W28_RUN) w28Pump();
  };
  bindGrid();
  B.querySelectorAll('[data-w28f]').forEach(b => b.onclick = () => { W28.filt = b.dataset.w28f; sfx('ui'); renderPanel(); });
  const q = B.querySelector('#w28q'); if (q) q.oninput = () => { W28.q = q.value; W28_Q = []; grid.innerHTML = w28GridHTML(P); bindGrid(); };
  B.querySelectorAll('[data-w28r]').forEach(b => b.onclick = () => { wdDir = (wdDir + (+b.dataset.w28r) + 4) % 4; });
  const bw = B.querySelector('#w28wear'); if (bw) bw.onclick = () => { if (!worn) { w28Wear(P, sel); W28.sel = null; } renderPanel(); };
  const bh = B.querySelector('#w28how'); if (bh) bh.onclick = () => { toast('🧭 ' + w28Name(sel) + ': ' + ((COSM[sel] && COSM[sel].src) || L2('jefes y eventos', 'bosses and events')), 'info', 6); sfx('ui'); };
  B.querySelector('#w28clr').onclick = () => { W28.sel = null; sfx('ui'); renderPanel(); };
  B.querySelector('#w28sets').onclick = () => { W28.sets = !W28.sets; sfx('ui'); renderPanel(); };
  const bk = B.querySelector('#w28back'); if (bk) bk.onclick = () => { W28.sets = false; sfx('ui'); renderPanel(); };
  const hb = B.querySelector('#wdHelm'); if (hb) hb.onchange = () => { P.hideHelm = hb.checked ? 1 : 0; refreshLook(); markDirty(true); renderPanel(); };
  if (P.cosAura && typeof cosAuraPaintPreview === 'function') { const cv = B.querySelector('#wdPrev'); cv.width = 192; cv.height = 176; cv.classList.add('cosAuraPreview'); }
  wdAtlas = P.atlas;
}
// en Auras, Cara, Títulos, Bailes y Estilista se usa la pantalla de siempre con la barra de pestañas nueva arriba
function w28Decor(B) {
  const wrap = B.querySelector('.wdwrap'); if (!wrap) return; wrap.classList.add('w28', 'w28old');
  B.querySelectorAll('.wdL .chips').forEach(c => { c.style.display = 'none'; });
  const R = B.querySelector('.wdR'); if (R && !R.querySelector('.w28tabs')) { R.insertAdjacentHTML('afterbegin', w28TabsHTML()); w28BindTabs(R); }
}
hookAround('renderWardrobe', (next, B) => {
  if (wdMode === 'cos') { w28Render(B); return; }
  const r = next(B); try { w28Decor(B); } catch (e) { errOnce('w28decor', e); } return r;
});
// vista previa: la prenda que estás probando, sin ponértela
hookAround('drawWardrobePreview', (next, dt) => {
  const P = G.P;
  if (!P || wdMode !== 'cos' || !W28.sel || panelTab !== 'wardrobe') return next(dt);
  const cos = w28Cos(P, W28.sel, wdSlot), o = P.atlas;
  let A; try { A = playerAtlas(Object.assign({}, P, { cos })); } catch (e) { errOnce('w28prev', e); return next(dt); }
  P.atlas = A; try { return next(dt); } finally { P.atlas = o; }
});
{ const st = document.createElement('style'); st.textContent = `
.w28{grid-template-columns:minmax(11em,32%) minmax(0,1fr)}
.w28 .frame{border:3px solid #c9902a;border-radius:.4em;background:linear-gradient(#2a1820,#1f1218);box-shadow:inset 0 0 0 2px #5a3a1a;padding:.5em;min-height:0;min-width:0}
.w28L{display:flex;flex-direction:column;align-items:stretch;gap:.25em}
.w28prev{flex:1;min-height:10.5em;display:flex;align-items:flex-end;justify-content:center;background:radial-gradient(ellipse at 50% 85%,#4a3020 0,#2a1810 45%,transparent 70%);border-radius:.4em;position:relative}
.w28 #wdPrev{width:150px;height:150px;max-width:100%;background:none;border-radius:0}.w28 #wdPrev.cosAuraPreview{width:100%;max-width:230px;height:auto}
.w28rot{position:absolute;bottom:40%;font-size:20px;background:#3a2414;border:2px solid #c9902a;color:#ffd27a;border-radius:50%;width:34px;height:34px;padding:0;min-height:0;line-height:1;z-index:1}
.w28try{position:absolute;top:.35em;left:.35em;right:.35em;background:#3a2a5a;border:2px solid #b080ff;border-radius:.4em;padding:.25em .4em;font-size:.78em;text-align:center;z-index:1}
.w28nm{font-size:1em;color:#ffd27a;margin-top:.3em}.w28src{font-size:.74em;color:#c8b8a0}
.w28acts{display:flex;gap:.35em;margin-top:.3em}.w28b{flex:1;background:#4a2e18;border:2px solid #c9902a;color:#ffe9b8;border-radius:.4em;padding:.4em .2em;font:inherit;font-size:.76em;min-height:0;line-height:1.15}.w28b.g{background:#7a4a10;color:#fff}.w28b.p{background:#3a2a5a;border-color:#b080ff}
.w28helm{font-size:.8em}
.w28R{display:flex;flex-direction:column;overflow:hidden}.w28old .wdR{overflow:auto}
.w28tabs{display:flex;gap:.25em;margin-bottom:.4em;flex:none}.w28tab{flex:1;min-width:0;background:#2e1c14;border:2px solid #6a4a2a;border-radius:.4em;color:#e8d8b8;padding:.15em 0;font:inherit;font-size:.62em;display:flex;flex-direction:column;align-items:center;min-height:0;line-height:1.15;overflow:hidden;white-space:nowrap}.w28tab b{font-size:1.6em}.w28tab.on{border-color:#ffd040;background:#5a3a12;color:#fff}
.w28bar{display:flex;gap:.3em;align-items:center;margin-bottom:.4em;flex:none}.w28ch{background:#2e1c14;border:2px solid #6a4a2a;border-radius:1em;color:#e8d8b8;padding:.2em .6em;font:inherit;font-size:.78em;white-space:nowrap;flex:none;height:auto;min-height:0;line-height:1.2}.w28ch.on{border-color:#ffd040;background:#5a3a12;color:#fff}
.w28bar input{min-width:0;width:auto;height:auto;flex:1;background:#120a0c;border:2px solid #6a4a2a;border-radius:.4em;color:#fff;padding:.25em .4em;font:inherit;font-size:.78em}.w28cnt{margin-left:auto;font-size:.78em;color:#ffd27a;white-space:nowrap}
.w28grid{flex:1;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:.4em;align-content:start;grid-auto-rows:max-content;padding-right:.25em}
.w28c{position:relative;cursor:pointer;flex:none;background:#2a1a14;border:2px solid #5a3a22;border-radius:.4em;padding:3px;display:flex;flex-direction:column;align-items:center;font:inherit;font-size:.7em;text-align:center;line-height:1.1;color:var(--text);min-height:0}
.w28c img{image-rendering:pixelated;width:62px;height:52px;object-fit:contain;background:#1a100c;border-radius:4px}.w28c span{margin-top:2px;overflow:hidden;max-height:2.3em}
.w28c.lock img{filter:grayscale(.85) brightness(.55)}.w28c.lock{color:#9a8a7a}
.w28c.on{border-color:#ffd040;box-shadow:0 0 0 2px #ffd04066}.w28c.sel{border-color:#b080ff;box-shadow:0 0 0 2px #b080ff88}
.w28c i{position:absolute;top:2px;right:3px;font-style:normal;font-size:11px}
.w28sets{flex:1;overflow:auto}
@media (max-aspect-ratio:1/1){.w28{grid-template-columns:1fr}.w28grid{max-height:60vh}}`; document.head.appendChild(st); }

if (typeof GSIS !== 'undefined') GSIS.unshift(['v728_armario', '👕 ' + L2('Armario nuevo (7.28)', 'New wardrobe (7.28)'), () => [
  L2('👕 Menú › Armario. Arriba eliges la pestaña: Cabeza, Torso, Piernas, Pies, Espalda, Auras, Cara, Títulos, Bailes o Estilista.', '👕 Menu › Wardrobe. At the top pick the tab: Head, Torso, Legs, Feet, Back, Auras, Face, Titles, Dances or Stylist.'),
  L2('👁 Toca cualquier prenda para vértela puesta en grande, también las que aún no tienes (salen en gris con 🔒). «Cómo conseguirlo» te dice de dónde sale.', '👁 Tap any piece to see it on you in big, even the ones you don\'t have yet (grey with 🔒). "How to get it" tells you where it comes from.'),
  L2('✓ Si la tienes, toca «Ponerme» (o tócala otra vez). ⭐ marca lo que llevas puesto. ⟲ ⟳ giran a tu personaje.', '✓ If you own it, tap "Wear" (or tap it again). ⭐ marks what you are wearing. ⟲ ⟳ turn your character.'),
  L2('🔎 Filtra con Todo / Tengo / Me falta o busca por nombre. «💾 Conjuntos» guarda lo que llevas en una percha y tiene el tinte.', '🔎 Filter with All / Owned / Missing or search by name. "💾 Outfits" saves what you wear on a hanger and has the dye.'),
  L2('🗡 Las 21 habilidades del asesino tienen iconos nuevos, uno distinto para cada una.', '🗡 The 21 assassin skills have new icons, a different one for each.'),
]]);
