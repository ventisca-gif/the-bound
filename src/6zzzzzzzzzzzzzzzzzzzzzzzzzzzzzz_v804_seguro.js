// =====================================================================================
// 8.04 · Seguro Médico del Gremio de Aventureros (las dos ediciones, solo ganchos, prefijo sg4)
// Pedido de Sergio (12 dic 2026): «crea un seguro médico para el gremio de aventureros, te cobran 500 monedas cada
// semana; a cambio algunos medicamentos te los dan gratis o un descuento del 10 %; la atención médica es deplorable y
// posiblemente te den sobrecargos por existir». Es una broma, pero justa: sin deudas y con recargos pequeños.
//  - En el Gremio de Arxar (el de Kael) hay dos NPC nuevos: Fermín, agente de seguros (alta, baja, póliza y recibos), y
//    el Dr. Remiendo, médico del seguro (una revisión gratis al día: +5 % de vida y un diagnóstico absurdo).
//  - Alta: 500 de oro ya (la primera semana se paga por adelantado). Luego 500 cada 7 días de juego (≈35 min jugando),
//    en hookAfter('newDay'). Recargos «por existir» a veces (45 %), de 5 a 75 de oro. Si un día antes no te llega, aviso.
//    Si el día del cobro no llega para la cuota, la póliza se cancela sola, sin deuda. Si llega para la cuota pero no
//    para el recargo, el recargo se perdona. Nunca se cobran semanas atrasadas.
//  - Coberturas: con Iris (Albor) el resfriado y la contusión gratis y el resto de curas con 10 % menos (con sala de
//    espera de 2 s y papeleo); pociones de vida y maná, antídoto y elixir: el 10 % de vuelta al comprarlas en cualquier
//    tienda; botiquín de cada semana pagada: 3 Pociones de Vida Pequeñas y 1 Antídoto (no se puede ganar oro vendiéndolo).
//  - En Supervivencia el seguro se pausa (no cobra ni cubre). Nada se dibuja por fotograma: sin coste de lag.
// =====================================================================================
SAVEKEYS.push('sg4');
const SG4 = { FEE: 500, DAYS: 7, SUR_P: 0.45, SUR_MAX: 75, MED: new Set(['pocion1', 'pocion2', 'pocion3', 'pocion4', 'eter1', 'eter2', 'eter3', 'eter4', 'antidoto', 'elixir']), FREE_ILL: new Set(['resfriado']), FREE_INJ: new Set(['contusion']), KIT: [['pocion1', 3], ['antidoto', 1]], HIST: 6 };
const SG4_SUR = [
  [L2('Recargo por existir', 'Surcharge for existing'), 5, 40],
  [L2('Recargo por respirar sin receta', 'Surcharge for breathing without a prescription'), 10, 35],
  [L2('Tasa por mirar al médico', 'Fee for looking at the doctor'), 5, 25],
  [L2('Recargo por tener rodillas (zona de riesgo)', 'Surcharge for having knees (risk area)'), 10, 45],
  [L2('Papeleo del papeleo', 'Paperwork for the paperwork'), 15, 50],
  [L2('Recargo por ser aventurero (profesión de riesgo)', 'Surcharge for being an adventurer (risky job)'), 20, 60],
  [L2('Tasa de sello del recibo', 'Receipt stamping fee'), 5, 20],
  [L2('Recargo por buena salud sospechosa', 'Surcharge for suspiciously good health'), 10, 40],
  [L2('Recargo por usar la puerta del gremio', 'Surcharge for using the guild door'), 5, 30],
  [L2('Recargo por leer la letra pequeña', 'Surcharge for reading the fine print'), 10, 35],
  [L2('Recargo por dormir (riesgo de soñar)', 'Surcharge for sleeping (risk of dreaming)'), 5, 30],
  [L2('Tasa por el bolígrafo del contrato', 'Fee for the contract pen'), 5, 15]];
const SG4_DX = [
  L2('Diagnóstico: tiene usted cara. Es crónico.', 'Diagnosis: you have a face. It is chronic.'),
  L2('Le receto agua y no morirse. En ese orden.', 'I prescribe water and not dying. In that order.'),
  L2('Sus análisis salieron. Ya volverán.', 'Your test results went out. They will be back.'),
  L2('Eso es psicológico. Lo de la flecha en la rodilla también.', 'That is all in your head. The arrow in the knee too.'),
  L2('Respire hondo. Más. Así no, que el gremio me cobra el aire.', 'Breathe in deeply. More. Not like that, the guild charges me for the air.'),
  L2('Tiene el pulso de alguien que paga un seguro: muy débil.', 'You have the pulse of someone who pays for insurance: very weak.'),
  L2('Póngase esta tirita. Donde quiera, da igual.', 'Put this plaster on. Anywhere you like, it does not matter.'),
  L2('No veo nada raro. Tampoco he mirado.', 'I see nothing unusual. I did not look either.'),
  L2('Su caso es fascinante. Para un libro, no para curarlo.', 'Your case is fascinating. For a book, not for curing it.'),
  L2('Le doy de alta. Y de baja. El sistema es así.', 'You are discharged. And admitted. The system works like that.'),
  L2('Diga «aaah». Más bajo, que despierta a la enfermera.', 'Say "aaah". Quieter, you will wake the nurse.'),
  L2('Tiene usted 37 grados. O 73. El termómetro es de segunda mano.', 'You are at 37 degrees. Or 73. The thermometer is second-hand.')];
const SG4_WAIT = [
  L2('Su turno: 4.817. Atendiendo al: 12.', 'Your number: 4,817. Now serving: 12.'),
  L2('Rellene el formulario 27-B por triplicado.', 'Fill in form 27-B in triplicate.'),
  L2('Llamando a la aseguradora… música de espera…', 'Calling the insurer… hold music…'),
  L2('La silla de espera está cubierta. Sentarse, no.', 'The waiting chair is covered. Sitting on it is not.')];

function sg4St() { const P = G.P; if (!P || P.ghost) return null; const s = P.sg4 = (P.sg4 && typeof P.sg4 === 'object') ? P.sg4 : {}; if (!Array.isArray(s.h)) s.h = []; return s; }
const sg4On = () => { const s = G.P && G.P.sg4; return !!(s && s.on) && !(typeof svOn === 'function' && svOn()); };
function sg4Log(kind, amt, txt) { const s = sg4St(); if (!s) return; s.h.unshift([calDay(), kind, Math.round(amt) | 0, txt || '']); if (s.h.length > SG4.HIST) s.h.length = SG4.HIST; }
function sg4Kit() { let n = 0; for (const [id, q] of SG4.KIT) if (ITEMS[id] && giveItem(id, q, true)) n += q; return n; }
function sg4Surcharge() { if (Math.random() >= SG4.SUR_P) return null; const r = pick(SG4_SUR), a = Math.min(SG4.SUR_MAX, r[1] + Math.floor(Math.random() * (r[2] - r[1] + 1))); return [r[0], a]; }
function sg4Join() { const P = G.P, s = sg4St(); if (!s || s.on) return; if (typeof svOn === 'function' && svOn()) { toast(L2('En Supervivencia el seguro no funciona.', 'The insurance does not work in Survival.'), 'warn'); return; }
  if (!Number.isFinite(P.gold) || P.gold < SG4.FEE) { toast(L2('Fermín: «Sin 500 de oro no hay póliza. Ni sonrisa.»', 'Fermín: "No 500 gold, no policy. No smile either."'), 'warn', 5); return; }
  P.gold -= SG4.FEE; const d = calDay(); s.on = 1; s.since = d; s.next = d + SG4.DAYS; s.warn = -1; s.n = (s.n | 0) + 1; sg4Log('in', SG4.FEE, L2('Alta y primera semana', 'Sign-up and first week'));
  const k = sg4Kit(); sfx('coin'); markDirty(true);
  banner('🩺 ' + L2('¡Asegurado!', 'Insured!'), L2('Fermín: «Bienvenido. Ahora ya puede enfermar con tranquilidad.»', 'Fermín: "Welcome. Now you can get sick with peace of mind."'));
  if (k) toast('🧰 ' + L2('Botiquín de bienvenida: 3 Pociones de Vida Pequeñas y 1 Antídoto (caducados ayer).', 'Welcome kit: 3 Small Health Potions and 1 Antidote (expired yesterday).'), 'loot', 6); }
function sg4Quit() { const s = sg4St(); if (!s || !s.on) return; s.on = 0; sg4Log('out', 0, L2('Baja voluntaria', 'Voluntary cancellation')); markDirty(true);
  banner('📄 ' + L2('Póliza cancelada', 'Policy cancelled'), L2('Fermín: «Lamentamos su marcha. Bueno, no mucho.»', 'Fermín: "We are sorry to see you go. Well, not very."')); }
// cobro semanal (y aviso el día antes)
function sg4Bill() { const P = G.P, s = sg4St(); if (!s || !s.on) return; const d = calDay();
  if (d < s.next) { if (d === s.next - 1 && s.warn !== d && P.gold < SG4.FEE) { s.warn = d; banner('⚠ ' + L2('Aviso del Seguro del Gremio', 'Guild Insurance notice'), L2('Mañana cobramos 500 de oro y no te alcanza. Si mañana sigue sin alcanzar, cancelamos la póliza (sin deudas).', 'Tomorrow we charge 500 gold and you are short. If you still are, the policy is cancelled (no debt).')); } return; }
  s.next = d + SG4.DAYS; s.warn = -1;
  if (!Number.isFinite(P.gold) || P.gold < SG4.FEE) { s.on = 0; sg4Log('out', 0, L2('Cancelada: no llegó el oro', 'Cancelled: not enough gold')); markDirty(true);
    banner('📄 ' + L2('Póliza cancelada por falta de oro', 'Policy cancelled for lack of gold'), L2('Tu salud ya no nos concierne. No debes nada. Vuelve cuando quieras con Fermín (Gremio de Arxar).', 'Your health no longer concerns us. You owe nothing. Come back any time to Fermín (Arxar Guild).')); return; }
  let sur = sg4Surcharge(), waived = false; if (sur && P.gold < SG4.FEE + sur[1]) { waived = true; }
  const tot = SG4.FEE + (sur && !waived ? sur[1] : 0); P.gold -= tot; sg4Log('fee', SG4.FEE, L2('Cuota semanal', 'Weekly fee')); if (sur && !waived) sg4Log('sur', sur[1], sur[0]);
  const k = sg4Kit(); sfx('coin'); markDirty(true);
  banner('🧾 ' + L2('Seguro del Gremio: ', 'Guild Insurance: ') + '−' + fmt(tot) + ' ' + L2('oro', 'gold'), sur ? (waived ? sur[0] + ': ' + L2('perdonado (no te alcanzaba).', 'waived (you were short).') : sur[0] + ': ' + fmt(sur[1]) + ' ' + L2('oro.', 'gold.')) : L2('Cuota semanal. Sin recargos esta vez. Qué raro.', 'Weekly fee. No surcharges this time. How odd.'));
  if (k) toast('🧰 ' + L2('Botiquín semanal: 3 Pociones de Vida Pequeñas y 1 Antídoto.', 'Weekly kit: 3 Small Health Potions and 1 Antidote.'), 'loot', 5); }
hookAfter('newDay', () => { try { if (sg4On()) sg4Bill(); } catch (e) { errOnce('sg4bill', e); } });

// ---------- consulta de Iris con el seguro: gratis o −10 % (y sala de espera) ----------
function sg4Price(kind, k, cure) { return (kind === 'ill' ? SG4.FREE_ILL : SG4.FREE_INJ).has(k) ? 0 : Math.round(cure * 0.9); }
function sg4Clinic() { const P = G.P, Q = clinicQuote(P), { ills, injuries } = Q; let busy = false;
  const items = ills.map(k => ({ n: ILL[k].n, full: ILL[k].cure, pay: sg4Price('ill', k, ILL[k].cure), ic: '🤒' })).concat(injuries.map(a => ({ n: a.n, full: a.cure, pay: sg4Price('inj', a.k, a.cure), ic: '🩹' })));
  const cost = items.reduce((n, a) => n + a.pay, 0), full = items.reduce((n, a) => n + a.full, 0);
  const row = a => `<div class="news ${a.pay ? 'bad' : 'good'}">${a.ic} <b>${esc(a.n)}</b> · <s>${fmt(a.full)}</s> → ${a.pay ? fmt(a.pay) + ' ' + L2('oro', 'gold') + ' (−10 %)' : L2('gratis con el seguro', 'free with insurance')}</div>`;
  openModal(`<h2>🩺 ${L2('Consulta de Iris · Seguro del Gremio', 'Iris’s clinic · Guild Insurance')}</h2><div class="pvBody"><div class="news">📋 ${esc(pick(SG4_WAIT))}</div>${items.map(row).join('') || `<div class="news good">${L2('Estás sano. El seguro no cubre estar sano.', 'You are healthy. The insurance does not cover being healthy.')}</div>`}${items.length ? `<div class="news">${L2('Ahorro del seguro: ', 'Insurance saving: ')}<b>${fmt(full - cost)}</b> ${L2('oro', 'gold')}</div>` : ''}</div><div class="row">${items.length ? `<button class="btn gold" id="sgCure">${cost ? L2('Curar todo', 'Treat everything') + ' · ' + fmt(cost) + ' ' + L2('oro', 'gold') : L2('Curar todo (cubierto)', 'Treat everything (covered)')}</button>` : ''}<button class="btn" id="mclose">${L2('Cerrar', 'Close')}</button></div>`, 'party');
  $('#mclose').onclick = closeModal; const b = $('#sgCure'); if (!b) return;
  b.onclick = () => { if (busy || G.P !== P) return; const fresh = clinicQuote(P); if (fresh.token !== Q.token) { sg4Clinic(); return; } if (!Number.isFinite(P.gold) || P.gold < cost) { toast(L2('No tienes oro suficiente', 'Not enough gold'), 'warn'); return; }
    busy = true; b.disabled = true; b.textContent = '⏳ ' + pick(SG4_WAIT);
    setTimeout(() => { try { if (G.P !== P || clinicQuote(P).token !== Q.token) { closeModal(); return; } if (P.gold < cost) { closeModal(); toast(L2('No tienes oro suficiente', 'Not enough gold'), 'warn'); return; }
      P.gold -= cost; for (const k of ills) illCure(k); injCure(); P.cold = 0; markDirty(true); if (cost || full) sg4Log('cure', cost, L2('Curas con Iris (ahorro ', 'Treatment with Iris (saved ') + fmt(full - cost) + ')');
      banner('💚 ' + L2('¡Curado!', 'Cured!'), L2('Iris: «Ya estás bien. El papeleo tardó más que la cura.»', 'Iris: "You are fine now. The paperwork took longer than the cure."')); sfx('level'); closeModal(); } catch (e) { errOnce('sg4cure', e); } }, 1800); }; }
hookBefore('clinicMenu', () => { if (!sg4On()) return; sg4Clinic(); return HOOK_SKIP; });

// ---------- pociones: el seguro te devuelve el 10 % al comprarlas en las tiendas ----------
hookAfter('renderShop', () => { try { if (!sg4On() || !shopState || shopState.kind === 'sell') return; const P = G.P;
  for (const b of $$('[data-buy]')) { const id = b.dataset.buy; if (!SG4.MED.has(id) || b._sg4) continue; b._sg4 = 1; const o = b.onclick;
    b.onclick = (...a) => { const g0 = P.gold; o && o.apply(b, a); const spent = g0 - P.gold; if (spent > 0 && sg4On()) { const r = Math.max(1, Math.round(spent * 0.1)); P.gold += r; sg4Log('back', r, ITEMS[id].n); toast('🩺 ' + L2('El seguro te devuelve el 10 %: +', 'The insurance refunds 10%: +') + fmt(r) + ' ' + L2('oro (tras 3 formularios)', 'gold (after 3 forms)'), 'loot', 3); markDirty(); renderShop(); } }; } } catch (e) { errOnce('sg4shop', e); } });

// ---------- NPC: Fermín (agente) y Dr. Remiendo (médico del seguro) en el Gremio de Arxar ----------
fitKind('body', 'sg4_traje', (p, A, s) => { const { tx0, tw, torsoTop: ty, cx, side, up, legTop, d, waistY } = A, R = tx0 + tw - 1, m = s.m, W = s.w, T = s.t;
  for (let y = legTop - 1; y <= legTop + 1; y++) { if (up || !side) for (let x = tx0; x <= R; x++) { if (!up && y > legTop - 1 && (x === cx - 1 || x === cx)) continue; p.set(x, y, x === tx0 ? m[1] : x === R ? m[3] : m[2]); } else { const x0 = d > 0 ? cx - 4 : cx + 1; for (let x = x0; x < x0 + 4; x++) p.set(x, y, m[2]); } }
  if (up) { for (let y = ty + 1; y < legTop; y++) p.set(cx - 1, y, m[1]); p.hl(tx0, ty, tw, m[3]); return; }
  if (side) { const fx = d > 0 ? R : tx0; for (let y = ty; y <= ty + 2; y++) p.set(fx, y, W[3]); for (let y = ty + 1; y <= waistY; y++) p.set(fx - d, y, T[2]); p.set(fx, ty + 3, m[4]); return; }
  for (let y = ty; y <= ty + 3; y++) { const w = Math.max(0, 3 - (y - ty)); for (let x = cx - w - 1; x <= cx + w; x++) p.set(x, y, W[x < cx ? 4 : 3]); p.set(cx - w - 2, y, m[4]); p.set(cx + w + 1, y, m[4]); }
  for (let y = ty + 1; y < waistY; y++) { p.set(cx - 1, y, T[y === ty + 1 ? 3 : 2]); p.set(cx, y, T[y === ty + 1 ? 3 : 1]); } p.set(cx - 1, waistY, T[1]);
  for (let y = ty + 5; y < legTop; y += 2) p.set(cx + 2, y, s.g); p.set(tx0 + 1, ty + 3, W[3]); p.set(tx0 + 2, ty + 3, s.pen); p.set(tx0 + 2, ty + 2, s.pen); });
fitKind('body', 'sg4_bata', (p, A, s) => { const { tx0, tw, torsoTop: ty, cx, side, up, legTop, d, waistY } = A, R = tx0 + tw - 1, m = s.m, ST = s.st;
  for (let y = legTop - 1; y <= legTop + 4; y++) { const e = y > legTop ? 1 : 0; if (side) { const x0 = d > 0 ? cx - 4 - e : cx + 1, x1 = d > 0 ? cx - 1 : cx + 3 + e; for (let x = x0; x <= x1; x++) p.set(x, y, x === x0 ? m[2] : m[3]); continue; }
    for (let x = tx0 - e; x <= R + e; x++) { if (!up && y > legTop && (x === cx - 1 || x === cx)) continue; p.set(x, y, x === tx0 - e ? m[4] : x === R + e ? m[2] : m[3]); } }
  if (up) { for (let y = ty + 2; y <= legTop + 3; y++) p.set(cx - 1, y, m[2]); return; }
  if (side) { const fx = d > 0 ? R : tx0; p.set(fx, ty + 1, ST[1]); p.set(fx, ty + 2, ST[1]); p.set(fx, ty + 3, ST[2]); p.set(fx - d, waistY + 2, s.sp[0]); return; }
  for (let y = ty + 1; y <= legTop + 4; y++) p.set(cx - 1, y, m[1]);
  p.set(cx - 3, ty, ST[1]); p.set(cx + 2, ty, ST[1]); p.set(cx - 3, ty + 1, ST[1]); p.set(cx + 2, ty + 1, ST[1]); p.set(cx - 2, ty + 2, ST[1]); p.set(cx + 1, ty + 2, ST[1]); p.set(cx + 1, ty + 3, ST[1]); p.set(cx + 1, ty + 4, ST[2]); p.set(cx + 2, ty + 4, ST[3]);
  p.set(R - 2, ty + 3, s.pen); p.set(R - 2, ty + 2, s.pen); p.hl(R - 3, ty + 4, 3, m[1]);
  p.set(tx0 + 1, waistY - 1, s.sp[0]); p.set(tx0 + 2, waistY, s.sp[1]); p.set(R - 1, legTop + 2, s.sp[2]); p.set(tx0 + 1, legTop + 3, s.sp[1]); });
fitKind('head', 'sg4_espejo', (p, A, s) => { if (A.up) return; const top = Math.round(A.headTop), cx = A.side ? Math.round(A.hx + A.d * 2) : Math.round(A.hx); const m = s.m;
  p.hl(Math.round(A.hx - A.hrx * 0.9), top + 1, Math.round(A.hrx * 1.8) + 1, s.b);
  p.set(cx - 1, top - 1, m[1]); p.set(cx, top - 1, m[2]); p.set(cx + 1, top - 1, m[1]); p.set(cx - 1, top, m[2]); p.set(cx, top, m[4]); p.set(cx + 1, top, m[3]); p.set(cx, top + 1, m[2]); });
const SG4C = { suit: P5(['#1c2028', '#2a303a', '#3a4250', '#4e5868', '#6a7688']), shirt: P5(['#b8c0cc', '#d4dae2', '#e8ecf0', '#f6f8fa', '#ffffff']), tie: P5(['#4a0a14', '#8a1426', '#c8243a', '#ee4a5a', '#ff8a90']), coat: P5(['#a8b0b8', '#c8ced4', '#e2e6ea', '#f2f4f6', '#ffffff']), steth: P5(['#141418', '#2a2a30', '#8a96a4', '#c8d0da', '#ffffff']) };
cosm('c_sg4_traje', L2('Traje de agente de seguros', 'Insurance agent suit'), 'body', () => ({ k: 'sg4_traje', m: SG4C.suit, w: SG4C.shirt, t: SG4C.tie, g: C('#c8a040'), pen: C('#2a5ad0') }), { src: L2('Fermín, Gremio de Arxar', 'Fermín, Arxar Guild') });
cosm('c_sg4_bata', L2('Bata manchada del Dr. Remiendo', 'Dr. Remiendo’s stained coat'), 'body', () => ({ k: 'sg4_bata', m: SG4C.coat, st: SG4C.steth, pen: C('#d82a3a'), sp: [C('#8a6a3a'), C('#6a8a3a'), C('#a04a3a')] }), { src: L2('Dr. Remiendo, Gremio de Arxar', 'Dr. Remiendo, Arxar Guild') });
cosm('c_sg4_espejo', L2('Espejo frontal de médico', 'Doctor’s head mirror'), 'head', () => ({ k: 'sg4_espejo', m: SG4C.steth, b: C('#2a2a30') }), { src: L2('Dr. Remiendo, Gremio de Arxar', 'Dr. Remiendo, Arxar Guild') });
const SG4_SELL = { sg4_fermin: [['c_sg4_traje', 9000]], sg4_remiendo: [['c_sg4_bata', 7000], ['c_sg4_espejo', 3000]] };
for (const k in SG4_SELL) for (const [id, pr] of SG4_SELL[k]) it('cosi_' + id, { n: COSM[id].n, t: 'cos', cos: id, price: pr, icon: ['hanger'], rar: 3 });
function sg4Shop(npcId) { const P = G.P, L_ = SG4_SELL[npcId] || [], pr = id => typeof luxPr === 'function' ? luxPr(ITEMS['cosi_' + id].price) : ITEMS['cosi_' + id].price, own = id => (P.wardrobe || []).includes(id);
  openModal(`<h2>👔 ${L2('Ropa del seguro', 'Insurance clothes')}</h2><div class="slist">${L_.map(([id]) => `<div class="srow">${iconHTML(['hanger'], 24)}<div class="sn"><b>${esc(COSM[id].n)}</b><small>${own(id) ? L2('ya lo tienes', 'owned') : fmt(pr(id)) + ' ' + L2('oro', 'gold')}</small></div><button class="btn sm" data-sg4c="${id}" ${own(id) ? 'disabled' : ''}>${L2('Comprar', 'Buy')}</button></div>`).join('')}</div><div class="row"><button class="btn" id="mclose">${L2('Cerrar', 'Close')}</button></div>`, 'shop');
  $('#mclose').onclick = closeModal;
  $$('[data-sg4c]').forEach(b => b.onclick = () => { const id = b.dataset.sg4c, c = pr(id); if (own(id)) return; if (!Number.isFinite(P.gold) || P.gold < c) { toast(L2('No tienes oro suficiente', 'Not enough gold'), 'warn'); return; } P.gold -= c; giveCosmetic(id); sfx('coin'); markDirty(true); sg4Shop(npcId); }); }
NPCS.sg4_fermin = { n: L2('Fermín', 'Fermín'), title: L2('Agente del Seguro del Gremio', 'Guild Insurance agent'), look: LK({ hair: HAIRS.negro, outfit: 'tunic', main: SG4C.suit }), lines: [
  L2('¡Seguro Médico del Gremio! Porque morir sale caro.', 'Guild Medical Insurance! Because dying is expensive.'),
  L2('Lea la letra pequeña. Bueno, mejor no.', 'Read the fine print. Actually, better not.'),
  L2('Lo cubrimos todo, menos lo que le pase.', 'We cover everything, except whatever happens to you.'),
  L2('¿Recargos? Pequeñitos. Casi ni se notan. Casi.', 'Surcharges? Tiny ones. You will barely notice. Barely.')] };
NPCS.sg4_remiendo = { n: L2('Dr. Remiendo', 'Dr. Remiendo'), title: L2('Médico del Seguro del Gremio', 'Guild Insurance doctor'), look: LK({ hair: HAIRS.blanco, outfit: 'robe', main: SG4C.coat }), lines: [
  L2('Siguiente. No, usted no. Bueno, sí.', 'Next. No, not you. Well, yes.'),
  L2('Estudié medicina por correspondencia. Me faltó una carta.', 'I studied medicine by mail. One letter never arrived.'),
  L2('Si le duele, no lo toque. Si no le duele, tampoco.', 'If it hurts, do not touch it. If it does not hurt, do not either.')] };
const SG4_APP = { sg4_fermin: [{ g: 'm', bt: 0, hs: 1, hair: 'negro', eyes: 'cafe', skin: 1, top: [0, 'gris'], bot: [0, 'negro'], shoe: [0, 'negro'] }, { body: 'c_sg4_traje' }],
  sg4_remiendo: [{ g: 'm', bt: 0, hs: 3, hair: 'blanco', eyes: 'azul', skin: 0, top: [0, 'blanco'], bot: [0, 'gris'], shoe: [0, 'marron'] }, { body: 'c_sg4_bata', head: 'c_sg4_espejo' }] };
hookAround('npcAtlas', (next, id, ...a) => { const d = SG4_APP[id]; if (!d) return next(id, ...a); return getAtlas('npc_' + id, () => { const L = heroLook('bardo', d[0], { weapon: 0 }, d[1], {}); L.weapon = null; L.back = null; return buildHeroAtlas(L); }); });
hookAfter('makeInterior', M => { try { if (!M || M.id !== 'gremio') return; spawnNPC('sg4_fermin', 10 * 16 + 8, 4 * 16 + 12, 'gremio', { face: 'down', L: 0, wander: 0 }); spawnNPC('sg4_remiendo', 2 * 16 + 8, 7 * 16 + 12, 'gremio', { face: 'right', L: 0, wander: 0 }); } catch (e) { errOnce('sg4npc', e); } });

// ventana de la póliza (Fermín)
function sg4Menu() { const P = G.P, s = sg4St(); if (!s) return; const on = sg4On(), sv = typeof svOn === 'function' && svOn(), d = calDay();
  const perks = [L2('Iris (Albor): resfriado y contusión gratis; el resto de curas, 10 % menos.', 'Iris (Albor): cold and bruise free; every other treatment 10% off.'),
    L2('Pociones de vida y maná, antídoto y elixir: te devolvemos el 10 % al comprarlos.', 'Health and mana potions, antidote and elixir: 10% back when you buy them.'),
    L2('Botiquín con cada semana pagada: 3 Pociones de Vida Pequeñas y 1 Antídoto.', 'A kit with every paid week: 3 Small Health Potions and 1 Antidote.'),
    L2('Una revisión gratis al día con el Dr. Remiendo (aquí al lado).', 'One free checkup a day with Dr. Remiendo (right over there).'),
    L2('Recargos pequeños y absurdos de vez en cuando (75 de oro como mucho).', 'Small, absurd surcharges now and then (75 gold at most).'),
    L2('Si no te llega el oro, te avisamos un día antes y cancelamos sin deudas.', 'If you are short of gold, we warn you a day before and cancel with no debt.')];
  const hist = s.h.length ? s.h.map(h => `<div class="news ${h[1] === 'out' ? 'bad' : h[1] === 'back' ? 'good' : ''}">${L2('Día ', 'Day ')}${h[0] + 1} · ${esc(h[3])}${h[2] ? ' · ' + (h[1] === 'back' ? '+' : '−') + fmt(h[2]) : ''}</div>`).join('') : `<div class="news">${L2('Sin recibos todavía.', 'No receipts yet.')}</div>`;
  const status = sv ? L2('En Supervivencia el seguro está en pausa.', 'In Survival the insurance is paused.') : on ? L2('Póliza activa. Próximo cobro en ', 'Active policy. Next charge in ') + Math.max(0, s.next - d) + L2(' días de juego.', ' game days.') : L2('Sin póliza.', 'No policy.');
  openModal(`<h2>🩺 ${L2('Seguro Médico del Gremio', 'Guild Medical Insurance')}</h2><div class="pvBody"><div class="news ${on ? 'good' : ''}"><b>${esc(status)}</b></div><div class="news">${L2('Cuota: ', 'Fee: ')}<b>500</b> ${L2('oro cada 7 días de juego (unos 35 minutos jugando).', 'gold every 7 game days (about 35 minutes of play).')}</div>${perks.map(t => `<div class="news">• ${esc(t)}</div>`).join('')}<h3>${L2('Recibos', 'Receipts')}</h3>${hist}</div><div class="row">${on ? `<button class="btn" id="sgOut">${L2('Darse de baja', 'Cancel policy')}</button>` : sv ? '' : `<button class="btn gold" id="sgIn">${L2('Contratar', 'Sign up')} · 500 ${L2('oro', 'gold')}</button>`}<button class="btn" id="mclose">${L2('Cerrar', 'Close')}</button></div>`, 'party');
  $('#mclose').onclick = closeModal; const bi = $('#sgIn'), bo = $('#sgOut');
  if (bi) bi.onclick = () => { closeModal(); sg4Join(); };
  if (bo) bo.onclick = () => { if (!bo.dataset.ok) { bo.dataset.ok = 1; bo.textContent = L2('¿Seguro que quiere cancelar su seguro? Toque otra vez', 'Sure you want to cancel your insurance? Tap again'); return; } closeModal(); sg4Quit(); }; }
// revisión diaria (Dr. Remiendo)
function sg4Checkup() { const P = G.P, s = sg4St(); if (!s) return;
  if (!sg4On()) { typeText(L2('Solo atiendo a asegurados. Y mal. Hable con Fermín.', 'I only see insured patients. Badly. Talk to Fermín.')); return; }
  const d = calDay(); if (s.chk === d) { typeText(L2('Ya le vi hoy. Una revisión al día, que el gremio me cuenta las tiritas.', 'I already saw you today. One checkup a day, the guild counts my plasters.')); return; }
  s.chk = d; const S = P.S, add = S ? Math.max(1, Math.round(S.maxhp * 0.05)) : 0; if (S && P.hp < S.maxhp) P.hp = Math.min(S.maxhp, P.hp + add); markDirty();
  typeText(pick(SG4_DX) + ' ' + L2('(+5 % de vida)', '(+5% HP)')); sfx('potion'); }
DLG_HOOKS.push((npc, opts) => {
  if (npc.id === 'sg4_fermin') opts.unshift({ label: L2('Seguro Médico del Gremio', 'Guild Medical Insurance'), icon: ['heart', '#6aff7a'], fn: () => { closeDialog(); sg4Menu(); } });
  if (npc.id === 'sg4_remiendo') opts.unshift({ label: L2('Revisión del seguro (gratis)', 'Insurance checkup (free)'), icon: ['heart', '#ffd040'], fn: () => sg4Checkup() });
  if (SG4_SELL[npc.id]) opts.push({ label: L2('Ropa del seguro', 'Insurance clothes'), icon: ['hanger'], fn: () => { closeDialog(); sg4Shop(npc.id); } });
  if (npc.id === 'medica_iris' && sg4On() && Math.random() < 0.5) npc.chat = L2('¿Tiene el seguro del gremio? Uf. Pase, pase.', 'You have the guild insurance? Oof. Come in, come in.'); });

// ---------- Lupa › Sistemas ----------
GSIS.push(['sg4_seguro', '🩺 ' + L2('Seguro Médico del Gremio', 'Guild Medical Insurance'), () => [
  L2('Fermín, agente del seguro, está en el Gremio de Arxar (el de Kael). La póliza cuesta 500 de oro al contratarla y otros 500 cada 7 días de juego (unos 35 minutos jugando).', 'Fermín, the insurance agent, is in the Arxar Guild (Kael’s). The policy costs 500 gold to sign up and another 500 every 7 game days (about 35 minutes of play).'),
  L2('Cubre: con Iris (Albor) el resfriado y la contusión gratis y el resto de curas con 10 % de descuento; el 10 % de vuelta al comprar pociones de vida y maná, antídotos y elixires; un botiquín con cada semana pagada; y una revisión diaria gratis con el Dr. Remiendo (+5 % de vida).', 'Covers: with Iris (Albor) cold and bruise free and every other treatment 10% off; 10% back when buying health and mana potions, antidotes and elixirs; a kit with every paid week; and a free daily checkup with Dr. Remiendo (+5% HP).'),
  L2('La atención es deplorable y a veces hay recargos absurdos (como mucho 75 de oro). Si un día antes del cobro no te llega, te avisan; si el día del cobro no llega, la póliza se cancela sin deudas. Darse de baja es gratis. En Supervivencia el seguro está en pausa.', 'The care is deplorable and sometimes there are absurd surcharges (75 gold at most). If you are short a day before the charge, you get a warning; if you are still short on the day, the policy is cancelled with no debt. Cancelling is free. In Survival the insurance is paused.')], () => null]);
