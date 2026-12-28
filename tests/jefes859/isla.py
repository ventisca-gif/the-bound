"""Jefes de 600 a 700 en su isla real, en Chrome y a velocidad normal: el jugador de prueba hace la expedición entera.
python3 tests/jefes859/isla.py PAGINA.html CARPETA drum|alabasta|sky"""
import json, os, sys
from playwright.sync_api import sync_playwright
url = 'file://' + os.path.abspath(sys.argv[1]); out = sys.argv[2]; isla = sys.argv[3]; os.makedirs(out, exist_ok=True); errs = []; H = os.path.dirname(os.path.abspath(__file__))
N = {'drum': 5, 'alabasta': 8, 'sky': 8}[isla]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--allow-file-access-from-files']); pg = b.new_page(viewport={'width': 900, 'height': 420})
    pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: 'hook ' in m.text and errs.append(m.text[:300]))
    pg.goto(url + '?lang=es'); pg.wait_for_timeout(3000); pg.evaluate("localStorage.setItem('thebound.seen', String(GAME_BUILD))")
    pg.click('#tNew'); pg.wait_for_timeout(500); pg.fill('#ccName', 'Prueba'); pg.click('#ccGo'); pg.wait_for_timeout(1500); pg.click('#introOk'); pg.wait_for_timeout(1500)
    print('version', pg.evaluate("GAME_VER + ' ' + GAME_BUILD"), isla, flush=True)
    pg.evaluate("c => { (0, eval)(c); }", '\n'.join(open(os.path.join(H, f), encoding='utf-8').read() for f in ('bot.js', 'isla.js')))
    pg.evaluate("i => J59I(i)", isla)
    if isla == 'sky':
        pg.wait_for_function("SKYJ_READY.every(k => SKYJ_IMAGES[k])", timeout=60000)
        pg.evaluate("() => { const M = makeGrandLine(), p = G.P, [x, y] = dawnPx(JAYA_MOOR); p.dawnHelm = dawnHelm('skiff', { x, y }); setMap(M, x, y, 'right'); XACT.jaya_land[2](); }")
        pg.wait_for_function("skyjOnJaya() && !G.fading"); pg.evaluate("J59.go = 1; skyjStart(0, 'jaya')")
    else:
        MOOR, LAND, PIE = ('DRUM_MOOR', 'dr_land', 'drOnFoot()') if isla == 'drum' else ('AL_MOOR', 'al_land', 'alFoot()')
        pg.wait_for_timeout(4000)
        pg.evaluate("() => { const M = makeGrandLine(), p = G.P, [x, y] = dawnPx(%s); p.dawnHelm = dawnHelm('skiff', { x, y }); setMap(M, x, y, 'up'); [p.x, p.y] = [x, y]; XACT.%s[2](); }" % (MOOR, LAND)); pg.wait_for_function(PIE + ' && !G.fading', timeout=30000)
        pg.evaluate("J59.go = 1; " + ('drStart()' if isla == 'drum' else 'alStart()'))
    n = 0; foto = 0; segundo = isla != 'sky'
    while True:
        pg.wait_for_timeout(5000); s = pg.evaluate("({ r: J59.res, fin: J59.fin, m: J59.m && [J59.m.mid, Math.round(J59.m.hp / J59.m.maxhp * 100), Math.round(G.t - J59.t0)], d: J59.d, e: J59.err, t: G.t, resc: J59.resc })")
        for r in s['r'][n:]: print('JEFE', json.dumps(r), flush=True)
        n = len(s['r'])
        if s['m'] and foto < 3 and s['m'][2] > 12 + foto * 40: foto += 1; pg.screenshot(path=os.path.join(out, '%s-%d.png' % (isla, foto)))
        if s['fin'] and not segundo:   # de Bellamy a las pruebas del cielo
            segundo = True
            pg.evaluate("() => { J59.go = 0; J59.fin = 0; J59.ini = 0; [G.P.x, G.P.y] = dawnPx(JAYA_PIER); XACT.jaya_sail[2](); }"); pg.wait_for_function("G.P.dawnHelm && !G.fading")
            pg.evaluate("() => { [G.P.x, G.P.y] = dawnPx(JAYA_STREAM); XACT.skyj_up[2](); }"); pg.wait_for_function('CINE.on'); pg.wait_for_timeout(800); pg.click('#cineX')
            pg.wait_for_function("G.map && G.map.skypiea && G.P.dawnHelm", timeout=30000); pg.evaluate("() => { [G.P.x, G.P.y] = dawnPx(SKYJ_GATE); XACT.skyj_gate[2](); }"); pg.wait_for_function('CINE.on'); pg.wait_for_timeout(800); pg.click('#cineX'); pg.wait_for_function('!CINE.on')
            pg.evaluate("() => { [G.P.x, G.P.y] = dawnPx(SKYJ_MOOR); XACT.skyj_land[2](); }"); pg.wait_for_function("skyjOnIsland() && !G.fading"); pg.evaluate("J59.go = 1; skyjStart(1, 'trials')"); continue
        if s['fin']: break
        if s['m'] and s['m'][2] > 700: errs.append('atascado en ' + str(s['m'])); break
    pg.screenshot(path=os.path.join(out, isla + '-final.png')); print('rescates', s['resc'], 'bot', s['e'][:3]); b.close()
errs = [e for e in errs if 'favicon' not in e]; print('jefes', n, 'de', N, 'errores', errs[:6]); sys.exit(1 if errs or n < N else 0)
