"""8.58 · en Chrome: cada enemigo cuenta una sola vez en todas las zonas y el oro de nivel alto sube solo desde el 500.
python3 tests/oro858/oro.py PAGINA.html CARPETA"""
import json, os, sys
from playwright.sync_api import sync_playwright
url = 'file://' + os.path.abspath(sys.argv[1]); out = sys.argv[2]; os.makedirs(out, exist_ok=True); fails = []; errs = []
Z = [('mundo', 'G.world', 100), ('archipielago', 'makeArchi()', 180), ('cielo', 'makeSky()', 220), ('celeste', 'makeCeleste()', 245), ('velo', 'makeVelo()', 300), ('lienzo', 'makeSinPintar()', 350),
     ('lomas', "makeCombat('ln_desierto')", 420), ('osore', "makeCombat('jp_osore')", 440), ('animas', "makeCombat('mx_desierto')", 480), ('tejidas', 'G.world', 550)]
IR = """([mk, lv]) => { const M = (0, eval)(mk); if (!M) return 0; const P = G.P; P.lv = lv; const c = M.camps.filter(c => !c.boss && !c.once && MOBS[c.mob]).sort((a, b) => Math.abs(a.lv - lv) - Math.abs(b.lv - lv))[0];
  G.fading = false; P.inside = M.isWorld ? null : M.id; const L = M.lvl[M.I(c.x, c.y)]; setMap(M, c.x * 16 + 8, c.y * 16 + 8, 'down'); P.L = L; return G.map.id; }"""
MATA = """() => { const P = G.P, m = G.ents.find(e => e.type === 'mob' && !e.dying && !e.remove && !e.boss && !e.aihSrc && e.camp && e.map === G.map.id); if (!m) return null; P.lv = Math.min(MAXLV - 1, m.lv); P.xp = 0;
  const k = P.stats.kills || 0, g = P.gold, xp = xpToNext(P.lv), lv = P.lv, b = P.best[m.mid] || 0, oro = m.gold; m.hp = 1; hitMob(m, 1e8, {}); let x = P.xp; for (let l = lv; l < P.lv; l++) x += xpToNext(l);
  return { mob: m.mid, lv: m.lv, campDead: !!m.camp.dead, muertes: (P.stats.kills || 0) - k, bestiario: (P.best[m.mid] || 0) - b, oro, ganado: P.gold - g, xpEnemigo: m.xp, xp: x }; }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--allow-file-access-from-files']); ctx = b.new_context(viewport={'width': 900, 'height': 420}, has_touch=True, is_mobile=True)
    pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: 'hook' in m.text and errs.append(m.text[:300]))
    pg.goto(url + '?lang=es'); pg.wait_for_timeout(3000); pg.evaluate("localStorage.setItem('thebound.seen', String(GAME_BUILD))")
    pg.tap('#tNew'); pg.wait_for_timeout(500); pg.fill('#ccName', 'Prueba'); pg.tap('#ccGo'); pg.wait_for_timeout(1500); pg.tap('#introOk'); pg.wait_for_timeout(1500); pg.evaluate("window.hurtPlayer = () => {}; 1")
    print('version', pg.evaluate("GAME_VER + ' ' + GAME_BUILD + ' · ' + document.querySelector('.tfoot').textContent"))
    for n, mk, lv in Z:
        r = None
        for _ in range(4):
            if not pg.evaluate(IR, [mk, lv]): break
            for _ in range(25):
                pg.wait_for_timeout(300); r = pg.evaluate(MATA)
                if r: break
            if r: break
        print(n, json.dumps(r)); pg.wait_for_timeout(300)
        if not r: fails.append(n + ': sin enemigos')
        elif r['muertes'] != 1 or r['bestiario'] != 1 or r['xp'] > r['xpEnemigo'] * 1.7 or r['ganado'] > r['oro'] * 2.5: fails.append(n + ': cuenta de más')
        if n in ('cielo', 'tejidas'): pg.screenshot(path=os.path.join(out, n + '.png'))
    o = pg.evaluate("[300, 499, 500, 525, 550, 600].map(l => { const b = Math.round(2 + l * 1.1), D = MOBS.lobo || Object.values(MOBS)[0]; return [l, mobStats(D, l).gold / b, mobStats(D, l, true).gold / (b === 0 ? 1 : Math.round((2 + l * 1.1) * 20))]; })")
    print('oro ×', o)
    for (l, m, j), (em, ej) in zip(o, [(1, 1), (1, 1), (1, 1), (1.5, 1.25), (2, 1.5), (2, 1.5)]):
        if abs(m - em) > .01 or abs(j - ej) > .01: fails.append('oro a nivel %d' % l)
    # un gancho que falla después de llamar a next no repite la función
    h = pg.evaluate("(() => { window.__n = 0; window.pruebaGancho = function () { __n++; return 5; }; hookAround('pruebaGancho', next => { next(); throw new Error('prueba'); }); hookAround('pruebaGancho', next => { next(); throw new Error('prueba'); }); return [pruebaGancho(), __n]; })()"); print('gancho', h)
    if h != [5, 1]: fails.append('gancho repite')
    pg.wait_for_timeout(1500); b.close()
errs = [e for e in errs if 'prueba' not in e]
print('errores', errs[:8]); print('FALLOS', fails); sys.exit(1 if fails or errs else 0)
