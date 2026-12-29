#!/usr/bin/env python3
"""Edición Play Store: busca nombres de franquicias (tools/play/franquicias.txt) en lo que el jugador puede ver.
Uso: python3 tools/play/franquicias.py file://$PWD/dist/play_test.html   (sale con código 1 si encuentra alguno)
Revisa nombres, frases y textos de NPCs, cosméticos, objetos, enemigos, jefes, misiones, peinados, títulos y mapas."""
import os, sys, json
from playwright.sync_api import sync_playwright
url = sys.argv[1]
terms = [l.strip() for l in open(os.path.join(os.path.dirname(__file__), 'franquicias.txt'), encoding='utf-8') if l.strip() and not l.startswith('#')]
JS = r"""(T) => { const hits = {}; const L = 'A-Za-zÁÉÍÓÚÜáéíóúüñÑ_';
  const re = T.map(t => [t, new RegExp('(^|[^' + L + '])' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^' + L + ']|$)')]);
  const add = (w, x) => { if (x == null) return; for (const v of (typeof x === 'object' ? Object.values(x) : [x])) { const s = String(v); for (const [t, r] of re) if (r.test(s)) (hits[t] = hits[t] || []).push(w + ': ' + s.slice(0, 80)); } };
  const each = (O, f) => { try { for (const k in O) f(k, O[k]); } catch (e) { } };
  each(NPCS, (k, v) => { add('NPC ' + k, v.n); add('NPC ' + k + ' (título)', v.title); if (Array.isArray(v.lines)) v.lines.forEach(l => add('NPC ' + k + ' (frase)', l && typeof l === 'object' && !Array.isArray(l) && l.t ? l.t : l)); });
  each(COSM, (k, v) => { add('Cosmético ' + k, v.n); add('Cosmético ' + k + ' (origen)', v.src); });
  each(ITEMS, (k, v) => { add('Objeto ' + k, v.n); add('Objeto ' + k + ' (texto)', v.d); });
  each(MOBS, (k, v) => add('Enemigo ' + k, v.n)); each(BOSSES, (k, v) => add('Jefe ' + k, v.n));
  each(QUESTS, (k, v) => { add('Misión ' + k, v.name || v.n); add('Misión ' + k + ' (texto)', v.desc); add('Misión ' + k + ' (final)', v.done); });
  [HS_M, HS_F].forEach((H, j) => H.forEach((h, i) => add('Peinado ' + (j ? 'F' : 'M') + i, h.n)));
  each(typeof TITLES !== 'undefined' ? TITLES : [], (k, v) => add('Título ' + k, v && (v.n || v.name)));
  each(typeof MAPS !== 'undefined' ? MAPS : {}, (k, v) => add('Mapa ' + k, v && (v.name || v.n)));
  return hits; }"""
EN_COMUN = {'Drum'}   # «War Drum» = tambor; «Isla Drum» se sigue buscando en español
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--allow-file-access-from-files']); pg = b.new_page(viewport={'width': 900, 'height': 500})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    hits = {}
    for lg in ('es', 'en'):   # en los idiomas que no son español los textos base llegan en inglés
        pg.goto(url + '?lang=' + lg); pg.wait_for_timeout(2500)
        pg.click('#tNew'); pg.wait_for_timeout(400); pg.fill('#ccName', 'Prueba'); pg.click('#ccGo'); pg.wait_for_timeout(1500); pg.click('#introOk'); pg.wait_for_timeout(2500)
        for t, v in pg.evaluate(JS, terms).items():
            if lg == 'en' and t in EN_COMUN: continue   # palabra inglesa normal (la pasada en español ya la vigila)
            hits.setdefault(t, []).extend(('[' + lg + '] ' + x) for x in v)
    b.close()
n = sum(len(v) for v in hits.values())
for t, v in hits.items():
    print(f'{t} ({len(v)}):'); [print('   ', x) for x in v[:8]]
print(f'franquicias: {n} avisos' + (' · errores de página: ' + '; '.join(errs[:3]) if errs else ''))
sys.exit(1 if n else 0)
