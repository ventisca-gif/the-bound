// ============================================================
// 8.68 · PARTE VIII, solo APK: la aventura del Mar de Dawn y el Grand Line contada en la línea del tiempo (no es historia del Vínculo: canon, LORE.md 38).
// No añade misiones: cada capítulo mira el progreso que ya guarda su isla. En Play no va (tools/play/excluir.txt).
// ============================================================
{ const D = k => H68D[k], B = (...id) => P => id.some(k => (P.bossKills || {})[k]), cap = (ret, c, f) => [ret, f, D(c), D(c + 'x')], n = (P, k) => (P[k] | 0) > 0 || (P[k] && typeof P[k] === 'object' && Object.keys(P[k]).length > 0);
  LTP.push(['p8', 'VIII', D('p8.n'), D('p8.l'), 'dawn', [
    cap('n:dawn_luffy', 'c81', P => !!P.dawnCrewJoined), cap('b:shells_morgan', 'c82', B('shells_morgan')), cap('b:orange_buggy', 'c83', B('orange_buggy')),
    cap('b:syrup_kuro', 'c84', P => !!P.syrupUsopp || B('syrup_kuro')(P)), cap('b:baratie_krieg', 'c85', P => !!P.baratieSanji || B('baratie_krieg')(P)), cap('b:con_arlong', 'c86', P => !!P.conomiCleared || (P.conomiChapter | 0) >= 7),
    cap('b:logue_arc_smoker', 'c87', P => (P.logueArcN | 0) >= 1), cap('n:rm_crocus', 'c88', P => !!P.rmDone), cap('b:dr_wapol', 'c89', P => n(P, 'drumRuns')), cap('n:lg_dorry', 'c8a', P => n(P, 'lgRuns')),
    cap('b:alabasta_boss_croc3', 'c8b', P => n(P, 'alabastaRuns')), cap('b:skyj_boss_enelFinal', 'c8c', P => n(P, 'skyjRuns')),
  ], { sep: 1, lv: 540, hint: D('hint') }]); }
