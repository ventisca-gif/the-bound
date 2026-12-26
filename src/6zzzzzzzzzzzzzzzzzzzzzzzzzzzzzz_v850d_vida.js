// ============================================================
// 8.50 · LA VIDA NO BAJA AL RECALCULAR. calcStats recorta P.hp y P.mp al tope de base antes de que se sumen la vida de ascensión, despertares,
// formas, joyas…: cada mejora que ganabas o perdías te quitaba hasta un tercio de la vida. Se guarda antes y se recorta al tope de verdad.
// ============================================================
hookAround('calcStats', (next, P, ...a) => { if (!P) return next(P, ...a); const h = P.hp, m = P.mp, r = next(P, ...a), S = P.S; if (S && !P.dead) { if (h > P.hp && S.maxhp > 0) P.hp = Math.min(h, S.maxhp); if (m > P.mp && S.maxmp > 0) P.mp = Math.min(m, S.maxmp); } return r; });
