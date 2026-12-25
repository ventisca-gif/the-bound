// ============================================================
// 8.33 · NINGUNA MISIÓN DA EXPERIENCIA DE MÁS (Sergio, 25 dic 2026)
// El tope de 6zf_balance (2,5 niveles las principales, 1,2 las demás) solo cogía las misiones que existían en ese archivo. Las de
// después (cielo, evolución, Velo Roto, Tierras sin Pintar, ídolos…) se quedaban sin él: las 12 del cielo subían de 200 a 681.
// Va al final para cogerlas todas, y se vuelve a mirar al entregar por si una se crea sobre la marcha.
// La caza, los oficios, los encargos y el oro no cambian. Nadie pierde nivel.
// ============================================================
function qxTope(Q) { const lv = Math.max(1, Q.lv || 1), jefe = (Q.obj || []).some(o => o.t === 'boss');
  return Math.round(xpToNext(Math.min(lv, MAXLV - 1)) * (/^evo_/.test(Q.id || '') ? 3 : Q.main || lv < 10 || (jefe && lv >= 200) ? 2.5 : 1.2)); }
function qxAjusta(Q) { if (Q && Q.rew && Q.rew.xp > 0 && !Q.board) { const t = qxTope(Q); if (Q.rew.xp > t) Q.rew.xp = t; } }
for (const id in QUESTS) { const Q = QUESTS[id]; if (Q && !Q.id) Q.id = id; qxAjusta(Q); }
hookBefore('completeQuest', id => { try { qxAjusta(QD(id)); } catch (e) { errOnce('qx', e); } });
