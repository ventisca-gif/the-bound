"""8.57 · menú de oficios y armaduras en el juego de verdad (Chrome, pantalla táctil de móvil).
python3 tests/oficios857/menu.py PAGINA.html CARPETA [play]
Abre el menú, toca «Llévame», camina hasta el árbol/la veta/la orilla y usa la herramienta; capturas del menú, del aviso y de las armaduras."""
import json, os, sys
from playwright.sync_api import sync_playwright
url = 'file://' + os.path.abspath(sys.argv[1]); out = sys.argv[2]; os.makedirs(out, exist_ok=True); fails = []
PREP = """() => { closeModal(); const P = G.P, W = G.world; P.lv = 33; P.gold = 70409; for (const i of ['hacha1','pico1','cana1']) giveItem(i, 1);
  P.tEq = Object.assign(P.tEq || {}, { tala: 'hacha1', mineria: 'pico1', pesca: 'cana1' }); P.jobs.tala.lv = 6; P.jobs.mineria.lv = 3; P.jobs.pesca.lv = 3; calcStats(P); P.hp = P.S.maxhp; window.hurtPlayer = () => {}; 
  window.__T = []; const t = toast; toast = function (m) { __T.push(String(m)); return t.apply(this, arguments); }; return 1; }"""
CEREZO = """() => { const P = G.P, W = G.world, o = W.objs.find(o => o.k === 'tree' && o.sp === 'cerezo' && o.deco && o.ty < 60); P.x = o.px - 14; P.y = o.py + 4; P.L = W.lvl[W.I(P.x >> 4, P.y >> 4)]; P.wp = null; return [o.tx, o.ty]; }"""
# punto libre a 5-7 casillas del destino, en línea recta y sin obstáculos
LEJOS = """() => { const P = G.P, W = G.world, { x, y } = P.wp, L = W.lvl[W.I(Math.floor(x), Math.floor(y))], ok = (a, b) => !blockedFor(W, Math.floor(a), Math.floor(b), L);
  for (const r of [7, 6, 5, 4, 3]) for (let k = 0; k < 32; k++) { const c = Math.cos(k * Math.PI / 16), s = Math.sin(k * Math.PI / 16); let v = true; for (let d = 0; d <= r; d += .25) for (const [i, j] of [[0,0],[.4,0],[-.4,0],[0,.4],[0,-.4]]) if (d > .6 && !ok(x + .5 + c * d + i, y + .5 + s * d + j)) { v = false; break; }
    if (v) { P.x = (x + .5 + c * r) * 16; P.y = (y + .5 + s * r) * 16; P.L = L; return r; } } return 0; }"""
ANDA = """async () => { const P = G.P, { x, y } = P.wp, t0 = performance.now(); let apagada = 0; while (performance.now() - t0 < 15000) { const dx = x * 16 + 8 - P.x, dy = y * 16 + 8 - P.y, d = Math.hypot(dx, dy); if (!P.wp && !apagada) apagada = Math.round(d); if (d < 5) break; inp.jx = dx / d * .7; inp.jy = dy / d * .7; await new Promise(r => setTimeout(r, 30)); } inp.jx = inp.jy = 0; return { llega: Math.round(Math.hypot(x * 16 + 8 - P.x, y * 16 + 8 - P.y)), apagada_a: apagada }; }"""
TOT = "() => G.P.inv.reduce((a, s) => a + (s ? (s.n || s.q || 1) : 0), 0)"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(viewport={'width': 900, 'height': 420}, device_scale_factor=2, has_touch=True, is_mobile=True)
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    def shot(n): pg.screenshot(path=os.path.join(out, n + '.png'))
    def entra(lang):
        pg.goto(url + '?lang=' + lang); pg.wait_for_timeout(3000)
        pg.evaluate("localStorage.clear()"); pg.goto('about:blank'); pg.goto(url + '?lang=' + lang); pg.wait_for_timeout(3000)   # ranuras de partida vacías
        pg.evaluate("localStorage.setItem('thebound.seen', String(GAME_BUILD))")
        pg.tap('#tNew'); pg.wait_for_timeout(500); pg.fill('#ccName', 'Prueba'); pg.tap('#ccGo'); pg.wait_for_timeout(1500); pg.tap('#introOk'); pg.wait_for_timeout(1500); pg.evaluate(PREP)
    entra('es'); print('version', pg.evaluate("document.querySelector('.tfoot').textContent"))
    print('cerezo', pg.evaluate(CEREZO)); pg.wait_for_timeout(2500)
    pg.evaluate("hbGather('tala')"); pg.wait_for_timeout(500); av = pg.evaluate("__T.slice(-3).join(' · ')"); print('aviso:', av); shot('aviso_cerezo')
    if 'adorno' not in (av or ''): fails.append('aviso del cerezo: %s' % av)
    pg.evaluate('qhOpen()'); pg.wait_for_timeout(700); shot('menu_arriba')
    pg.evaluate("document.querySelector('#modal .qhjobs').scrollIntoView()"); pg.wait_for_timeout(400); shot('menu_oficios')
    pg.evaluate("(document.querySelector('#modal .q3arm') || document.querySelector('#modal .qhjobs')).scrollIntoView()"); pg.wait_for_timeout(400); shot('menu_armadura')
    print('texto:', pg.evaluate("document.querySelector('#modal .qhjobs').innerText.slice(0, 500)"))
    des = pg.evaluate("[...document.querySelectorAll('#modal button')].filter(b => b.getClientRects().length && (b.scrollWidth > b.clientWidth + 2 || b.getBoundingClientRect().right > innerWidth)).map(b => b.textContent)"); print('botones cortados:', des)
    if des: fails.append('botones cortados')
    pg.evaluate('closeModal()')
    for job in ('tala', 'mineria', 'pesca'):
        pg.evaluate("(() => { const P = G.P, W = G.world; P.x = 118.5 * 16; P.y = 154 * 16; P.L = W.lvl[W.I(118, 154)]; P.wp = null; })()"); pg.wait_for_timeout(1500)   # desde el centro de Albor
        pg.evaluate('qhOpen()'); pg.wait_for_timeout(300); sel = '#modal [data-qhwp="%s"]' % job
        pg.evaluate("s => document.querySelector(s).scrollIntoView({ block: 'center' })", sel); pg.wait_for_timeout(200); pg.tap(sel); pg.wait_for_timeout(300)
        wp = pg.evaluate('G.P.wp && { t: G.P.wp.t, loc: [G.P.wp.x, G.P.wp.y], m: G.P.wp.m }'); r = pg.evaluate(LEJOS); pg.wait_for_timeout(1500); shot('flecha_' + job)
        a = pg.evaluate(ANDA); pg.wait_for_timeout(500); shot('llegada_' + job); n0 = pg.evaluate(TOT)
        pg.evaluate("j => { closeModal(); hbGather(j); }", job); pg.wait_for_timeout(300); act = pg.evaluate("G.P.job ? 'trabaja ' + G.P.job.kind : G.P.fishing ? 'pesca' : 'NADA: ' + __T.slice(-1)")
        for _ in range(60):
            if job == 'pesca' or not pg.evaluate('!!G.P.job'): break
            pg.wait_for_timeout(300)
        got = 'pescando' if job == 'pesca' else pg.evaluate(TOT) - n0
        print(job, json.dumps([wp, r, a, act, got], ensure_ascii=False)); pg.evaluate('G.P.fishing = null; G.P.job = null; G.P.wp = null')
        if act.startswith('NADA') or not got: fails.append(job + ': ' + act)
    # todos los botones del menú, tocados de verdad
    n = pg.evaluate("(qhOpen(), document.querySelectorAll('#modal .qhjobs button, #modal .q3arm button').length)"); tx = []
    for i in range(n):
        t = pg.evaluate("i => { closeModal(); G.P.wp = null; qhOpen(); const b = document.querySelectorAll('#modal .qhjobs button, #modal .q3arm button')[i]; if (!b) return null; const t = b.textContent; b.click(); return t + ' → ' + (G.P.wp ? G.P.wp.t + ' · ' + (wpRoute(G.P.wp) ? 'con ruta' : 'SIN RUTA') : 'abre'); }", i); tx.append(t)
        if t and 'SIN RUTA' in t: fails.append(t)
        if t and 'Más' in t: pg.wait_for_timeout(250); shot('mas_%d' % i)
    print('botones', tx); pg.evaluate('closeModal()')
    for lang in ('en', 'pt', 'ja', 'tr', 'fr', 'de'):
        entra(lang); pg.evaluate(CEREZO); pg.evaluate('qhOpen()'); pg.wait_for_timeout(400); pg.evaluate("document.querySelector('#modal .qhjobs').scrollIntoView()"); pg.wait_for_timeout(300); shot('menu_' + lang)
        d = pg.evaluate("[...document.querySelectorAll('#modal .qhjobs *, #modal .q3arm *')].filter(b => b.getClientRects().length && b.getBoundingClientRect().right > innerWidth + 1).length"); print(lang, 'desbordados', d)
        if d: fails.append(lang + ' desborda')
    # arriba del todo: el nivel máximo de cada edición, sin anunciar lo que no existe
    entra('es'); print('nivel máximo', pg.evaluate('MAXLV'), 'topes', pg.evaluate("['tala','mineria','pesca'].map(j => [j, jobCap(j), jobCap(j) + 30 - 10 * (mastRank(j) || 0)])"))
    play = pg.evaluate("!MAPW_LIST.some(e => e.id === 'dawn')")
    for lv in (74, 114, 122, 134):
        pg.evaluate("""lv => { const P = G.P; P.lv = MAXLV; calcStats(P); P.hp = P.S.maxhp; for (const j of ['tala', 'mineria', 'pesca']) { P.jobs[j].lv = lv; const id = Object.keys(ITEMS).filter(k => ITEMS[k].t === 'tool' && ITEMS[k].tool === j && (ITEMS[k].lv || 1) <= P.lv && RECIPES.some(r => r.out === k)).sort((a, b) => ITEMS[b].power - ITEMS[a].power)[0]; giveItem(id, 1); P.tEq[j] = id; } }""", lv)
        pg.evaluate('qhOpen()'); pg.wait_for_timeout(400); pg.evaluate("document.querySelector('#modal .qhjobs').scrollIntoView()"); pg.wait_for_timeout(300); shot('menu_oficio_%d' % lv)
        tx = pg.evaluate("document.querySelector('#modal .qhjobs').innerText + ' ' + (document.querySelector('#modal .q3arm') || {}).innerText"); print('oficio', lv, tx[:900].replace(chr(10), ' / '))
        mal = [w for w in ('Dawn', 'Coralita', 'Nacarita', 'Piedra del Mar', 'Palma de Coral', 'Coralino', 'Foosha', 'Bellwood', 'Japón', 'Grand Line', 'Skypiea') if w in tx]
        if play and mal: fails.append('Play anuncia %s con oficio %d' % (mal, lv))
        if lv == 134 or lv == 122:
            pg.evaluate("document.querySelector('#modal [data-ofxpez]') && document.querySelector('#modal [data-ofxpez]').click()"); print('mejor pez →', pg.evaluate("G.P.wp && [G.P.wp.t, G.P.wp.m, !!wpRoute(G.P.wp)]")); pg.evaluate('closeModal(); G.P.wp = null')
    pg.evaluate("openPanel && 1")
    if errs: fails.append('errores de página')
    print('errores', sorted(set(errs))[:8]); b.close()
print('FALLOS', json.dumps(fails, ensure_ascii=False)); sys.exit(1 if fails else 0)
