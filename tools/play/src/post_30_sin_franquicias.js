// ================= Play 1.0.17: sin nombres de franquicias =================
// Solo edición Play Store. Lo que comparte archivo con lo original y no se puede quitar con excluir.txt se
// renombra aquí. Comprobación: python3 tools/play/franquicias.py file://$PWD/dist/play_test.html (debe decir 0).
if (NPCS.jp_neru) { NPCS.jp_neru.n = L2('Cantante del callejón', 'Alley singer');
  if (Array.isArray(NPCS.jp_neru.lines)) NPCS.jp_neru.lines = NPCS.jp_neru.lines.map(l => /Miku|Teto/.test(String(l)) ? L2('¿Ya empezó el concierto? Avísame cuando llegue el dúo.', 'Has the concert started? Tell me when they get to the duet.') : l); }
for (const [id, es, en] of [['c_neru_chaleco', 'Chaleco amarillo de cantante', 'Yellow singer vest'], ['c_neru_piernas', 'Falda de cantante', 'Singer skirt'], ['c_neru_botas', 'Botas de cantante', 'Singer boots']]) {
  if (COSM[id]) { COSM[id].n = L2(es, en); COSM[id].src = L2('Regalo de una cantante', 'Gift from a singer'); }
}
// el Mar de Dawn (escenario crossover) no existe en Play: sus materiales vienen de «islas lejanas»
for (const k in ITEMS) { const it = ITEMS[k], d = it && it.d; if (!d) continue;
  const fx = s => typeof s === 'string' ? s.replace(/islas del Mar de Dawn/g, 'islas lejanas').replace(/islas de Dawn/g, 'islas lejanas').replace(/the Dawn islands/g, 'the distant islands').replace(/Mar de Dawn/g, 'mar lejano').replace(/Dawn Sea islands/g, 'distant islands').replace(/Dawn Sea/g, 'distant sea') : s;
  if (typeof d === 'object') { for (const l in d) d[l] = fx(d[l]); } else it.d = fx(d); }
