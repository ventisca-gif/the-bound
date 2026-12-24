// ================= 7.31: tienda y anuncios con recompensa (Pase › 🛒 Tienda), compartida por las dos ediciones =================
// - Edición Play Store (PLAY_EDITION): compras de Google Play y anuncios de AdMob de verdad.
// - APK original (versión de amigos): la misma tienda, pero todo es GRATIS (botón «Gratis», sin anuncios: «Reclamar»).
//   Se ve el precio que tendrá en Google Play para juzgar si vale. Los productos se cambian aquí y valen para las dos.
// Habla con la parte Android (tools/play/android, MainActivity.java) por window.TBPlay y recibe respuestas en
// window.tbPlayEv(tipo, json). Todo lo que ya era gratis sigue gratis; nada de esto da ventaja en combate.
//   - Anuncios con recompensa: el jugador elige verlos (nunca saltan solos). PB ×2 durante 30 min y una bolsa de oro.
//   - Pase Dorado · Invierno (pase_dorado_invierno): una fila dorada encima del Pase 2 (12 recompensas, cada 5 niveles).
//   - Pack Fundador (pack_fundador): efecto de arma Real, Capa del Fundador, título Fundador y 5.000 de oro.
// Las compras únicas las guarda Google: al reinstalar o cambiar de teléfono vuelven solas («owned»).
// Para probar en el navegador sin la app: play_test.html?tbsim=1 (simula compras y anuncios).
SAVEKEYS.push('shopOwn', 'pdGot', 'pbx', 'adDay');

const TBP = { prices: {}, billing: false, ad: false, busy: null, msg: '' };
const TBP_SIM = /[?&]tbsim=1\b/.test(location.search);
const TBP_FREE = typeof PLAY_EDITION === 'undefined';   // APK original: sin pagos ni anuncios (7.35: paquetes bloqueados, solo en Google Play)
const TBP_REF = { pase_dorado_invierno: 'S/ 12.99', pack_fundador: 'S/ 7.99' };   // precio en Google Play (Perú), solo para mostrarlo
function tbpHas() { return TBP_FREE || typeof TBPlay !== 'undefined' || TBP_SIM; }
function tbpInfo() { if (TBP_FREE) return {}; try { return typeof TBPlay !== 'undefined' ? JSON.parse(TBPlay.info()) : { billing: TBP_SIM, ad: TBP_SIM, test: true }; } catch (e) { return {}; } }
function tbpCall(fn, arg) {
  if (TBP_FREE) {   // versión de amigos: recompensas diarias sin anuncios; los paquetes no se pueden reclamar (7.35)
    if (fn === 'buy') toast('🔒 ' + L2('Este paquete solo está en la versión de Google Play.', 'This pack is only in the Google Play version.'), 'info', 4); else if (fn === 'showAd') adReward(arg);
    TBP.busy = null; if (typeof panelTab !== 'undefined' && panelTab === 'pass' && P2UI.tab === 3 && !$('#panel').hidden) renderPanel(); return;
  }
  if (typeof TBPlay !== 'undefined') { try { arg === undefined ? TBPlay[fn]() : TBPlay[fn](arg); } catch (e) { errOnce('tbp ' + fn, e); } return; }
  if (!TBP_SIM) return;   // simulación para probar sin teléfono
  setTimeout(() => {
    if (fn === 'buy') tbPlayEv('bought', JSON.stringify({ ids: [arg], order: 'SIM' }));
    else if (fn === 'showAd') { tbPlayEv('reward', JSON.stringify(arg)); tbPlayEv('adDone', JSON.stringify(arg)); }
    else if (fn === 'prices') tbPlayEv('prices', JSON.stringify({ pase_dorado_invierno: 'S/ 12.90', pack_fundador: 'S/ 7.90' }));
    else if (fn === 'owned') tbPlayEv('owned', JSON.stringify((G.P && G.P.shopOwn) || []));
  }, 350);
}

// ---------- contenido de pago (dibujado con el motor: sigue todas las estructuras de BODY_T) ----------
const PDP = { oro: NVP.oro, noche: NVR('#1c2658'), champ: NVR('#e6d6a6'), blanco: NVW, vino: NVP.vino, morado: NVR('#5a1a90') };
const PDC = { src: L2('Pase Dorado · Invierno', 'Golden Pass · Winter') }, PFC = { src: L2('Pack Fundador', 'Founder Pack') };
const PD_COS = [
  ['c_pd_gorro', 'Gorro Dorado de Noel', 'Golden Santa Hat', 'head', () => ({ k: 'nv_santa', m: PDP.oro, cover: 'hat' }), PDC],
  ['c_pd_jersey', 'Jersey de Noche Dorada', 'Golden Night Sweater', 'body', () => ({ k: 'sweater', m: PDP.noche, s: PDP.oro, cuff: PDP.oro, band: PDP.oro, r: PDP.oro, nvd: ['tree'] }), PDC],
  ['c_pd_abrigo', 'Abrigo Real de Invierno', 'Royal Winter Coat', 'body', () => ({ k: 'coat', m: PDP.blanco, s: PDP.oro, nvd: ['fur_top', 'fur_hem', 'buttons'] }), PDC],
  ['c_pd_vestido', 'Vestido de Gala Invernal', 'Winter Gala Dress', 'body', () => ({ k: 'dress', m: PDP.champ, s: PDP.blanco, nvd: ['fur_hem', 'fur_top', 'belt'] }), PDC],
  ['c_pd_pantalon', 'Pantalón de Noche Dorada', 'Golden Night Trousers', 'legs', () => ({ k: 'pants', m: PDP.noche, s: PDP.oro, nvd: ['trim'] }), PDC],
  ['c_pd_falda', 'Falda de Gala Invernal', 'Winter Gala Skirt', 'legs', () => ({ k: 'skirt', m: PDP.champ, s: PDP.blanco, nvd: ['fur_hem'] }), PDC],
  ['c_pd_botas', 'Botas Reales de Nieve', 'Royal Snow Boots', 'feet', () => ({ k: 'boots', m: PDP.blanco, s: PDP.oro, nvd: ['fur_top'] }), PDC],
  ['c_pd_capa', 'Capa de Noche Estrellada', 'Starry Night Cape', 'back', () => ({ k: 'cape', o: PDP.noche, i: PDP.oro, tr: PDP.oro, emb: PDP.blanco }), PDC],
  ['c_pd_halo', 'Halo de Estrellas Doradas', 'Golden Star Halo', 'head', () => ({ k: 'nv_crimhalo', m: PDP.oro }), PDC],
  ['c_pd_alas', 'Alas de Ángel Dorado', 'Golden Angel Wings', 'back', () => ({ k: 'wings', o: PDP.oro }), PDC],
  ['c_pf_capa', 'Capa del Fundador', 'Founder Cape', 'back', () => ({ k: 'cape', o: PDP.morado, i: PDP.oro, tr: PDP.oro, emb: PDP.oro }), PFC],
];
for (const [id, es, en, slot, vis, src] of PD_COS) cosm(id, L2(es, en), slot, vis, src);
if (typeof FIT_OK_NEW !== 'undefined') { FIT_OK_NEW['c_pd_vestido|m5'] = 1; FIT_OK_NEW['c_pd_vestido|m8'] = 1; }   // igual que los demás vestidos
WFX.dorado = { n: L2('Medialunas Doradas', 'Golden Crescents'), c: ['#4a3000', '#c09020', '#ffe060', '#fff6c0', '#ffffff'], pc: ['#ffe060', '#fff6c0', '#ffffff'], n2: 3, src: PDC.src };
WFX.real = { n: L2('Tajo Real', 'Royal Slash'), c: ['#1a0430', '#5a1a90', '#c060ff', '#ffd860', '#fff8e0'], pc: ['#ffd860', '#c060ff', '#ffffff'], n2: 3, src: PFC.src };
MOUNTS.pd_trineo = { n: L2('Trineo Real Dorado', 'Royal Golden Sleigh'), sp: 2.25, fly: 1, nv: 'trineo', pass2: 1, col: MOUNTS.nv_trineo.col, mane: MOUNTS.nv_trineo.mane };
// el trineo dorado usa el dibujo del trineo con el cuerpo blanco y dorado (el dibujo se guarda en caché la primera vez)
hookBefore('genMount', k => { if (k === 'pd_trineo' && !NVM._red) { NVM._red = NVM.red; NVM.red = PDP.blanco; } });
hookAfter('genMount', (r, k) => { if (k === 'pd_trineo' && NVM._red) { NVM.red = NVM._red; NVM._red = null; } });
TITLES.push(['t_fundador', L2('Fundador', 'Founder'), 'oro', P => (P.shopOwn || []).includes('pack_fundador'), L2('Pack Fundador de la tienda.', 'Founder Pack from the shop.')]);
TIT_ID.t_fundador = TITLES[TITLES.length - 1];   // 7.35: sin esto la lista de títulos fallaba y no se podía elegir ninguno

const PD_TRACK = [[5, 'cos', 'c_pd_gorro'], [10, 'wfx', 'dorado'], [15, 'cos', 'c_pd_jersey'], [20, 'cos', 'c_pd_abrigo'], [25, 'cos', 'c_pd_vestido'], [30, 'cos', 'c_pd_pantalon'],
  [35, 'cos', 'c_pd_falda'], [40, 'cos', 'c_pd_botas'], [45, 'cos', 'c_pd_capa'], [50, 'cos', 'c_pd_halo'], [55, 'cos', 'c_pd_alas'], [60, 'mnt', 'pd_trineo']];
const PF_ITEMS = [['wfx', 'real'], ['cos', 'c_pf_capa'], ['tit', 't_fundador'], ['gold', 5000]];
const SHOP = {
  pase_dorado_invierno: { n: L2('Pase Dorado · Invierno', 'Golden Pass · Winter'), ic: '★', season: 2 },
  pack_fundador: { n: L2('Pack Fundador', 'Founder Pack'), ic: '👑' },
};
function shopOwns(id) { return ((G.P && G.P.shopOwn) || []).includes(id); }
function shopRewardName(r) { return r[0] === 'tit' ? L2('Título: ', 'Title: ') + L2('Fundador', 'Founder') : pr2Name(r); }
function shopGive(r) {
  const P = G.P;
  if (r[0] === 'cos') giveCosmetic(r[1], true); else if (r[0] === 'wfx') wfxGive(r[1], true); else if (r[0] === 'mnt') nvGiveMount(r[1]);
  else if (r[0] === 'gold') P.gold += r[1]; else if (r[0] === 'tit') { const T = titOwned(P); if (!T.includes(r[1])) T.push(r[1]); }
}
function pdGrant(upTo, quiet) {
  const P = G.P; if (!P || !shopOwns('pase_dorado_invierno')) return 0;
  P.pdGot = Array.isArray(P.pdGot) ? P.pdGot : []; let n = 0;
  for (const [lv, t, id] of PD_TRACK) if (lv <= upTo && !P.pdGot.includes(lv)) { P.pdGot.push(lv); shopGive([t, id]); n++; if (!quiet) banner('★ ' + L2('Pase Dorado · nivel ', 'Golden Pass · level ') + lv, shopRewardName([t, id])); }
  if (n) markDirty(true); return n;
}
// cada nivel nuevo del Pase 2 da también su recompensa dorada (si se compró)
hookAfter('grantPass2', (r, lv) => { pdGrant(lv); });
function shopGrant(id, restored) {
  const P = G.P; if (!P || !SHOP[id]) return;
  P.shopOwn = Array.isArray(P.shopOwn) ? P.shopOwn : [];
  const fresh = !P.shopOwn.includes(id); if (fresh) P.shopOwn.push(id);
  if (id === 'pase_dorado_invierno') { const n = pdGrant(pass2State().lv, true); if (fresh) banner('★ ' + SHOP[id].n, n ? L2('Recibes ', 'You get ') + n + L2(' recompensas doradas ya ganadas.', ' golden rewards already earned.') : L2('Sube el Pase 2 para ganar las recompensas doradas.', 'Level up Pass 2 to earn the golden rewards.')); }
  if (id === 'pack_fundador' && fresh) { for (const r of PF_ITEMS) if (!(restored && r[0] === 'gold')) shopGive(r); banner('👑 ' + SHOP[id].n, L2('¡Gracias por apoyar The Bound!', 'Thanks for supporting The Bound!')); }
  if (fresh) { sfx('level'); markDirty(true); }
}

// ---------- anuncios con recompensa ----------
const AD_PL = {
  pb: { ic: '⚡', n: L2('PB ×2 durante 30 min', 'PB ×2 for 30 min'), max: 2 },
  gold: { ic: '💰', n: L2('Bolsa de oro', 'Bag of gold'), max: 3 },
};
// 7.35: igual que entregar una caravana (1500 + nivel × 80); antes 200 + nivel × 15 era muy poco (una victoria del Coliseo da 2000 + nivel × 60)
// 7.49 (Sergio): seguía siendo poco frente al regalo diario (3000 + nivel × 250). Ahora cada bolsa = 60 % del regalo diario base
// (3 bolsas ≈ 1,8 regalos diarios; siguen por debajo del regalo semanal).
function adGoldAmt() { return Math.round((3000 + ((G.P && G.P.lv) || 1) * 250) * 0.6); }
function adDay() { const P = G.P, d = new Date().toDateString(); if (!P.adDay || P.adDay.d !== d) P.adDay = { d, n: {} }; return P.adDay; }
function adLeft(pl) { return AD_PL[pl].max - (adDay().n[pl] || 0); }
function pbBoostOn() { return G.P && G.P.pbx > Date.now(); }
hookAround('passXp', (next, n) => next(pbBoostOn() ? n * 2 : n));
hookAround('pass2Xp', (next, n) => next(pbBoostOn() ? n * 2 : n));
function adReward(pl) {
  const P = G.P; if (!P || !AD_PL[pl]) return; const D = adDay(); D.n[pl] = (D.n[pl] || 0) + 1;
  if (pl === 'pb') { P.pbx = Math.max(Date.now(), P.pbx || 0) + 30 * 60000; toast('⚡ ' + L2('PB ×2 activos 30 minutos', 'PB ×2 active for 30 minutes'), 'quest', 5); }
  if (pl === 'gold') { const g = adGoldAmt(); P.gold += g; toast('💰 +' + fmt(g) + L2(' de oro', ' gold'), 'quest', 4); sfx('coin'); }
  markDirty(true); uiDirty.hud = true;
}

// ---------- respuestas de la parte Android ----------
window.tbPlayEv = function (type, data) {
  let d = null; try { d = JSON.parse(data); } catch (e) { d = data; }
  if (type === 'prices') Object.assign(TBP.prices, d || {});
  else if (type === 'billing') TBP.billing = !!(d && d.ok);
  else if (type === 'adReady') TBP.ad = !!(d && d.ok);
  else if (type === 'bought') { TBP.busy = null; for (const id of (d && d.ids) || []) shopGrant(id, false); }
  else if (type === 'owned') { for (const id of d || []) shopGrant(id, true); }
  else if (type === 'buyPending') { TBP.busy = null; toast(L2('Pago pendiente: recibirás la compra cuando se confirme.', 'Payment pending: you will get it once it is confirmed.'), 'info', 6); }
  else if (type === 'buyCancel') TBP.busy = null;
  else if (type === 'buyFail') { TBP.busy = null; toast(L2('No se pudo abrir la compra. Revisa tu conexión e inténtalo otra vez.', 'Could not open the purchase. Check your connection and try again.'), 'info', 5); }
  else if (type === 'reward') adReward(d);
  else if (type === 'adDone' || type === 'adSkip') { TBP.busy = null; TBP.ad = false; if (type === 'adSkip') toast(L2('Mira el anuncio hasta el final para recibir la recompensa.', 'Watch the ad to the end to get the reward.'), 'info', 4); }
  else if (type === 'updReady') { tbUpdAsk(); return; }
  else if (type === 'adFail') { TBP.busy = null; toast(L2('Ahora no hay anuncios disponibles. Prueba en un rato.', 'No ads available right now. Try again later.'), 'info', 4); }
  if (typeof panelTab !== 'undefined' && panelTab === 'pass' && P2UI.tab === 3 && !$('#panel').hidden) renderPanel();
};
// 1.0.89: la actualización de Play ya se bajó en segundo plano → preguntar si reiniciar (guarda antes)
function tbUpdAsk() {
  if (TBP.updAsked) return; TBP.updAsked = 1;
  openModal(`<h2>⬇ ${L2('Actualización lista', 'Update ready')}</h2><p>${L2('Ya se descargó la nueva versión de The Bound. Reinicia para instalarla: tu partida se guarda antes.', 'The new version of The Bound has been downloaded. Restart to install it: your game is saved first.')}</p><div class="row"><button class="btn gold" id="tbUpdGo">${L2('Reiniciar ahora', 'Restart now')}</button><button class="btn" id="mclose">${L2('Más tarde', 'Later')}</button></div>`);
  $('#tbUpdGo').onclick = () => { try { saveGame(true); } catch (e) {} closeModal(); setTimeout(() => tbpCall('updInstall'), 300); };
  $('#mclose').onclick = () => { closeModal(); };
}
// al cargar la partida: precios y compras guardadas en Google (recupera lo comprado al reinstalar)
hookAfter('startGame', () => { if (!tbpHas()) return; tbpCall('prices'); tbpCall('owned'); });

// ---------- pestaña 🛒 Tienda en el panel del pase ----------
hookAfter('p2TabsHTML', h => h.replace(/<\/div>$/, `<button class="p2tab tdtab ${P2UI.tab === 3 ? 'on' : ''}" data-p2t="3"><b>🛒</b>${L2('Tienda', 'Shop')}<small>${L2('Apoya el juego', 'Support the game')}</small></button></div>`));
function tdPrice(id) { return TBP.prices[id] || (tbpHas() ? '…' : '—'); }
function tdRender(B) {
  const P = G.P, info = tbpInfo(), can = tbpHas(), S2 = pass2State(), pdOwn = shopOwns('pase_dorado_invierno'), pfOwn = shopOwns('pack_fundador'), lock2 = passLocked(2);
  const pbLeft = pbBoostOn() ? Math.ceil((P.pbx - Date.now()) / 60000) : 0;
  const ads = Object.keys(AD_PL).map(pl => { const A = AD_PL[pl], left = adLeft(pl), on = pl === 'pb' && pbLeft;
    return `<div class="tdad"><span class="tdic">${A.ic}</span><div><b>${A.n}${pl === 'gold' ? ' · +' + fmt(adGoldAmt()) : ''}</b><small>${on ? L2('Activo: quedan ', 'Active: ') + pbLeft + L2(' min', ' min left') + ' · ' : ''}${L2('Hoy: ', 'Today: ')}${Math.max(0, left)}/${A.max}</small></div>
      <button class="btn sm gold" data-tdad="${pl}" ${!can || left <= 0 || TBP.busy ? 'disabled' : ''}>${left <= 0 ? '🎬 ' + L2('Mañana', 'Tomorrow') : TBP_FREE ? '🎁 ' + L2('Reclamar', 'Claim') : '🎬 ' + L2('Ver anuncio', 'Watch ad')}</button></div>`; }).join('');
  const pdCards = PD_TRACK.map(([lv, t, id], i) => { const got = pdOwn && S2.lv >= lv; return `<div class="p2c tdg ${got ? 'got' : ''} ${t === 'mnt' ? 'mnt big' : ''}" data-td-pd="${i}"><small>${L2('Nv.', 'Lv.')}${lv}</small><div class="p2th">${p2Thumb([t, id])}</div><span>${esc(shopRewardName([t, id]))}</span>${got ? '<i>✓</i>' : pdOwn ? '<i>🔒</i>' : '<i>★</i>'}</div>`; }).join('');
  const pfCards = PF_ITEMS.map((r, i) => `<div class="p2c tdg ${pfOwn ? 'got' : ''}" data-td-pf="${i}"><div class="p2th">${r[0] === 'tit' ? '<span class="p2emo">🏷</span>' : p2Thumb(r)}</div><span>${esc(shopRewardName(r))}</span>${pfOwn ? '<i>✓</i>' : ''}</div>`).join('');
  const buyBtn = (id, own, off) => own ? `<span class="tdown">✓ ${L2('Comprado', 'Purchased')}</span>` : off ? `<span class="tdown off">🔒 ${L2('Temporada terminada', 'Season over')}</span>` : TBP_FREE ? `<div class="tdfree"><span class="tdown off">🔒 ${L2('Solo en Google Play', 'Google Play only')}</span><small>${TBP_REF[id]}</small></div>`
    : `<button class="btn gold tdbuy" data-tdbuy="${id}" ${!can || TBP.busy ? 'disabled' : ''}>${L2('Comprar', 'Buy')} · ${esc(tdPrice(id))}</button>`;
  B.innerHTML = `<div class="frame passw p2w tdw">
    <div class="tdhero"><b>🛒 ${L2('Tienda', 'Shop')}</b><small>${L2('Todo lo que se juega sigue gratis. Las compras son solo de aspecto: no dan ventaja en combate ni en PvP.', 'Everything you play stays free. Purchases are cosmetic only: no advantage in combat or PvP.')}</small></div>
    ${TBP_FREE ? `<p class="tdnote">🔒 ${L2('Versión de amigos: los paquetes solo se compran en la versión de Google Play (con su precio debajo). Toca una recompensa para verla en el armario. Las recompensas diarias sí son gratis aquí.', 'Friends version: the packs can only be bought in the Google Play version (price below). Tap a reward to preview it in the wardrobe. Daily rewards are free here.')}</p>` : ''}
    ${can || TBP_FREE ? '' : `<p class="tdnote">${L2('Las compras y los anuncios funcionan en la app de Google Play.', 'Purchases and ads work in the Google Play app.')}</p>`}
    ${info.test ? `<p class="tdnote">${L2('Modo de prueba: los anuncios son de prueba de Google.', 'Test mode: ads are Google test ads.')}</p>` : ''}
    <h3>${TBP_FREE ? '🎁 ' + L2('Recompensas diarias', 'Daily rewards') : '🎬 ' + L2('Recompensas por anuncio', 'Ad rewards')}</h3><p class="tdsub">${TBP_FREE ? L2('En Google Play se consiguen viendo un anuncio corto; aquí, sin anuncios.', 'On Google Play you get these by watching a short ad; here, no ads.') : L2('Opcionales: tú eliges cuándo ver un anuncio corto.', 'Optional: you choose when to watch a short ad.')}</p><div class="tdads">${ads}</div>
    <div class="tdbox gold"><div class="tdhd"><div><b>★ ${SHOP.pase_dorado_invierno.n}</b><small>${L2('Colecciones doradas, Carmesí y Navidad cada 5 niveles del Pase 2. Al nivel 60 recibes el Trineo Real Dorado y el Trineo HD. Recibes al momento las de los niveles que ya tienes.', 'Golden, Crimson and Christmas collections every 5 levels of Pass 2. Get the Royal Golden Sleigh and HD Sleigh at level 60. You get the ones for levels you already have right away.')}</small><small>${L2('Tu Pase 2: nivel ', 'Your Pass 2: level ')}${S2.lv} · ${passLeftTxt(2)}</small></div>${buyBtn('pase_dorado_invierno', pdOwn, lock2)}</div>
      <div class="p2track tdtrack">${pdCards}</div></div>
    <div class="tdbox royal"><div class="tdhd"><div><b>👑 ${SHOP.pack_fundador.n}</b><small>${L2('Para quien quiera apoyar el juego desde el principio.', 'For those who want to support the game from the start.')}</small></div>${buyBtn('pack_fundador', pfOwn, false)}</div>
      <div class="p2track tdtrack">${pfCards}</div></div>
    <div class="tdfoot">${TBP_FREE ? '' : `<button class="btn sm" id="tdrest" ${can ? '' : 'disabled'}>⟳ ${L2('Restaurar compras', 'Restore purchases')}</button>`}${info.privacy ? `<button class="btn sm" id="tdpriv">🔒 ${L2('Privacidad de anuncios', 'Ad privacy')}</button>` : ''}</div></div>`;
  B.querySelectorAll('[data-tdad]').forEach(b => b.onclick = () => { if (TBP.busy) return; TBP.busy = 'ad'; sfx('ui'); tbpCall('showAd', b.dataset.tdad); setTimeout(() => { if (TBP.busy === 'ad') TBP.busy = null; }, 90000); });
  B.querySelectorAll('[data-tdbuy]').forEach(b => b.onclick = () => { if (TBP.busy) return; TBP.busy = 'buy'; sfx('ui'); tbpCall('buy', b.dataset.tdbuy); setTimeout(() => { if (TBP.busy === 'buy') TBP.busy = null; }, 120000); });
  const rs = B.querySelector('#tdrest'); if (rs) rs.onclick = () => { tbpCall('owned'); tbpCall('prices'); toast(L2('Buscando tus compras…', 'Looking for your purchases…'), 'info', 3); };
  const pv = B.querySelector('#tdpriv'); if (pv) pv.onclick = () => tbpCall('privacy');
  B.querySelectorAll('img.p2im').forEach(im => W28_Q.push(im)); if (!W28_RUN) w28Pump();
}
hookAround('renderPass', (next, B) => { if (P2UI.tab !== 3) return next(B); tdRender(B); });
// la estela de oro en la barra del pase cuando los PB ×2 están activos
hookAfter('updateHUD', () => { const b = document.querySelector('.p2hero small'); if (b && pbBoostOn() && !b.dataset.pbx) { b.dataset.pbx = 1; b.insertAdjacentHTML('beforeend', ' · ⚡ PB ×2'); } });

{ const st = document.createElement('style'); st.textContent = `
.tdtab b{color:#ffd860}.tdw h3{margin:10px 0 2px}
.tdhero{background:linear-gradient(120deg,#3a2a08,#7a5a10 45%,#2a1a40);border:2px solid #ffd860;border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:4px}
.tdhero b{font-size:17px;color:#fff3c0}.tdhero small{color:#f4e6c0}
.tdnote{background:#2a2410;border:1px dashed #b89a40;border-radius:8px;padding:6px 10px;color:#f0dca0;font-size:12px;margin:6px 0}
.tdsub{font-size:12px;opacity:.8;margin:0 0 6px}
.tdads{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:8px}
.tdad{display:flex;align-items:center;gap:10px;background:#1a2232;border:2px solid #4a6a9a;border-radius:10px;padding:8px}
.tdad>div{flex:1;display:flex;flex-direction:column}.tdad small{opacity:.8;font-size:11px}.tdic{font-size:24px}
.tdbox{border-radius:12px;padding:10px;margin-top:12px}.tdbox.gold{background:linear-gradient(180deg,#3a2c08,#1e1a10);border:2px solid #ffd860}
.tdbox.royal{background:linear-gradient(180deg,#2a1240,#16101e);border:2px solid #c080ff}
.tdhd{display:flex;gap:10px;align-items:center;justify-content:space-between}.tdhd>div{display:flex;flex-direction:column;gap:3px;flex:1}
.tdhd b{font-size:15px;color:#fff0b0}.tdhd small{font-size:11px;opacity:.85}
.tdbuy{white-space:nowrap;font-size:14px;padding:8px 14px}.tdown{color:#9af0a0;font-weight:bold;white-space:nowrap}.tdown.off{color:#c0a0a0}
.tdtrack{margin-top:8px}.p2c.tdg{border-color:#c8a040}.p2c.tdg>i{color:#ffd860}
.tdfree{display:flex;flex-direction:column;align-items:center;gap:2px}.tdfree small{font-size:10px;opacity:.8;white-space:nowrap}
.tdfoot{display:flex;gap:8px;justify-content:center;margin-top:12px}
`; document.head.appendChild(st); }

// Lupa: qué es la tienda
if (typeof GSIS !== 'undefined') GSIS.unshift(['play_tienda', '🛒 ' + L2('Tienda y anuncios', 'Shop and ads'), () => [
  L2('🛒 En Pase › Tienda: anuncios opcionales (PB ×2 durante 30 minutos y bolsa de oro, con límite diario), el Pase Dorado de Invierno (una fila dorada encima del Pase 2) y el Pack Fundador.', '🛒 In Pass › Shop: optional ads (PB ×2 for 30 minutes and a bag of gold, with a daily limit), the Winter Golden Pass (a golden row on top of Pass 2) and the Founder Pack.'),
  L2('✨ Todo es de aspecto: no da ventaja en combate ni en PvP. Lo que ya era gratis sigue gratis.', '✨ Everything is cosmetic: no advantage in combat or PvP. What was free stays free.'),
  TBP_FREE ? L2('🔒 En esta versión los paquetes solo se ven (se compran en Google Play); las recompensas diarias son gratis y sin anuncios.', '🔒 In this version the packs can only be previewed (they are bought on Google Play); daily rewards are free with no ads.') : L2('⟳ Las compras las guarda Google: al reinstalar o cambiar de teléfono vuelven solas o con «Restaurar compras».', '⟳ Google keeps your purchases: after reinstalling or changing phones they come back on their own or with "Restore purchases".'),
]]);
