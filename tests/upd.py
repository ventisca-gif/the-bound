"""Prueba del actualizador interno (v4.3) con un servidor local que hace de GitHub.

python3 tests/upd.py file://$PWD/dist/test.html out.png

Crea una versión falsa más nueva a partir de dist/test.html, la sirve con CORS y comprueba:
aviso en el título, descarga con verificación, reinicio en la versión nueva (en un iframe con la misma partida),
novedades, botón atrás de Android, rollback si la versión descargada no arranca, descarga dañada y aviso de APK nuevo.
Chromium se abre sin --allow-file-access-from-files, como el WebView de Android.
"""
import gzip, hashlib, http.server, json, os, re, shutil, sys, tempfile, threading
from playwright.sync_api import sync_playwright

url, out = sys.argv[1], sys.argv[2]
base_html = open(url.replace('file://', ''), 'rb').read()
# 8.50: la página completa (dist/test.html) ya no cabe en IndexedDB (máximo 133 169 152 bytes); se sirve la del actualizador de verdad, sin los dibujos de los enemigos
nueva_html = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'update', 'thebound.html'), 'rb').read() if len(base_html) > 132e6 else base_html
assert len(nueva_html) < 132e6
cur = int(re.search(rb'GAME_BUILD\s*=\s*(\d+)', base_html).group(1))
NEW = cur + 1
tmp = tempfile.mkdtemp()
srv_dir = os.path.join(tmp, 'srv'); os.makedirs(srv_dir)
page = os.path.join(tmp, 'apk.html'); open(page, 'wb').write(base_html)


def make(build, ver, broken=False, min_apk=0, bad_sha=False, gz=True, gz_bad=False):
    h = re.sub(rb"GAME_VER\s*=\s*'[^']+',\s*GAME_BUILD\s*=\s*\d+", ("GAME_VER = '%s', GAME_BUILD = %d" % (ver, build)).encode(), nueva_html, count=1); assert h != nueva_html or ver == 'installed'
    h = h.replace(b'<div class="tfoot">', b'<div class="tfoot">TEST ' + ver.encode() + b' | ', 1)
    if broken:   # nunca llega al título
        h, nb = re.subn(rb'function boot\(hot\)\s*\{', b'function boot(hot){throw new Error("roto");', h, count=1); assert nb == 1
    open(os.path.join(srv_dir, 'thebound.html'), 'wb').write(h)
    info = {'build': build, 'ver': ver, 'date': '2026-11-20', 'file': 'thebound.html', 'size': len(h),
            'sha256': hashlib.sha256(h + (b'x' if bad_sha else b'')).hexdigest(), 'minApk': min_apk,
            'apk': 'https://github.com/ventisca-gif/the-bound-update/releases/latest',
            'notes': {'es': ['Novedad de prueba ' + ver, 'Otra novedad'], 'en': ['Test change ' + ver]}}
    if gz:   # 6.56: copia comprimida
        z = gzip.compress(h, 6, mtime=0)
        open(os.path.join(srv_dir, 'thebound.html.gz'), 'wb').write(z)
        info.update({'gz': 'thebound.html.gz', 'gzSize': len(z), 'gzSha256': hashlib.sha256(z + (b'x' if gz_bad else b'')).hexdigest()})
    open(os.path.join(srv_dir, 'version.json'), 'w').write(json.dumps(info))


class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=srv_dir, **k)
    def end_headers(s): s.send_header('Access-Control-Allow-Origin', '*'); s.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(s, *a): pass
    def do_GET(s): REQ.append(s.path.split('?')[0]); return super().do_GET()


REQ = []
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
U = 'file://' + page + '?upd=' + 'http://127.0.0.1:%d/' % port
res = {}
shot_i = [0]


def shot(pg):
    nm = out.replace('.png', '_%d.png' % shot_i[0]); pg.screenshot(path=nm); shot_i[0] += 1; print('shot', nm)


def clic(pg, fr, sel):
    """Clic de verdad dentro del marco descargado, sin selectores de Playwright: al resolverlos describe el <iframe> con su
    srcdoc entero y con más de ~100 MB se cae la pestaña de la prueba (no el juego). Cierra antes las novedades si tapan,
    comprueba que el elemento está encima de todo y pulsa con el ratón (el marco ocupa toda la pantalla)."""
    for _ in range(100):
        pg.evaluate("() => { const b = document.getElementById('nwOk'); if (b && b.getClientRects().length && !document.getElementById('otaFrame')) b.click(); }")
        r = fr.evaluate("""sel => { const nw = document.getElementById('nwOk'); if (nw && nw.getClientRects().length) { nw.click(); return null; }
            const e = document.querySelector(sel); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const b = e.getBoundingClientRect(); if (!b.width) return null;
            const x = b.x + b.width / 2, y = b.y + b.height / 2, h = document.elementFromPoint(x, y); return h && (h === e || e.contains(h)) ? [x, y] : null; }""", sel)
        if r: pg.mouse.click(*r); return
        pg.wait_for_timeout(200)
    raise AssertionError('no se puede pulsar ' + sel)


with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--autoplay-policy=no-user-gesture-required'])
    ctx = b.new_context(viewport={'width': 900, 'height': 500}, device_scale_factor=1, has_touch=True)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    # Keep the simulated server at the installed version while creating the save.
    # Advertising NEW here races the title's automatic check and covers #ccGo.
    make(cur, 'installed')
    # 1) partida nueva en la versión del APK
    pg.goto(U); pg.wait_for_timeout(2500)
    pg.evaluate("localStorage.setItem('thebound.seen', String(GAME_BUILD))")
    pg.click('#tNew'); pg.wait_for_timeout(400); pg.fill('#ccName', 'Sergio'); pg.click('#ccGo'); pg.wait_for_timeout(1200); pg.click('#introOk'); pg.wait_for_timeout(300)
    pg.evaluate("(G.P.gold = 4321, saveGame(true))")
    res['apk_build'] = pg.evaluate('GAME_BUILD')
    # ajustes: sección de actualizaciones
    pg.evaluate("openPanel('opts')"); pg.wait_for_timeout(300)
    res['opts_has_upd'] = pg.evaluate("!!document.getElementById('oUpd')"); shot(pg)
    pg.evaluate("closePanel()")
    # 2) volver al título: busca solo y avisa
    make(NEW, '9.%d' % NEW)
    pg.goto(U); pg.wait_for_timeout(5500)
    res['modal_after_check'] = pg.evaluate("!document.getElementById('modal').hidden && !!document.getElementById('updGo')")
    res['title_msg'] = pg.evaluate("document.getElementById('tUpdMsg').textContent"); shot(pg)
    pg.click('#updGo')
    # Wait for the real OTA frame: large lossless art packages can take over four seconds.
    # wait_for_function, no wait_for_selector: Playwright describe el elemento en su registro y copia el srcdoc entero
    # (la página, >100 MB desde la 8.24), y eso tumba la pestaña de la prueba aunque el juego vaya bien.
    pg.wait_for_function("() => !!document.getElementById('otaFrame')", timeout=30000)
    # 3) se reinició en la versión nueva
    res['frame'] = pg.evaluate("!!document.getElementById('otaFrame')")
    fr = pg.frames[1] if len(pg.frames) > 1 else None
    pg.wait_for_timeout(3500)
    res['child_build'] = fr.evaluate('GAME_BUILD') if fr else None
    res['child_ota'] = fr.evaluate('window.__TB_OTA') if fr else None
    res['child_footer'] = fr.evaluate("document.querySelector('.tfoot').textContent") if fr else None
    res['child_news_open'] = fr.evaluate("!document.getElementById('modal').hidden && !!document.querySelector('.newsm')") if fr else None
    res['meta'] = pg.evaluate("JSON.parse(localStorage.getItem('thebound.ota'))")
    res['gz_used'] = '/thebound.html.gz' in REQ and '/thebound.html' not in REQ
    shot(pg)
    if fr:
        fr.evaluate("closeModal()")
        clic(pg, fr, '[data-slot]'); pg.wait_for_timeout(1500)
        res['child_gold'] = fr.evaluate('G.P.gold')
        pg.evaluate('window.onAndroidBack()'); pg.wait_for_timeout(300)
        res['back_opens_menu'] = fr.evaluate("!document.getElementById('panel').hidden")
        res['child_opts_ver'] = fr.evaluate("document.getElementById('oUpd') && document.getElementById('oUpd').nextElementSibling.textContent")
        shot(pg)
    # 4) relanzar: sigue en la versión nueva y ya no avisa
    pg.goto(U); pg.wait_for_timeout(6500)
    # el juego relanzado (66 MB) puede tardar más en cargar dentro del marco: se espera hasta que esté listo
    for _ in range(60):
        if len(pg.frames) > 1 and pg.frames[1].evaluate("typeof GAME_BUILD !== 'undefined' && !!document.getElementById('tUpdMsg')"): break
        pg.wait_for_timeout(500)
    fr = pg.frames[1] if len(pg.frames) > 1 else None
    res['relaunch_build'] = fr.evaluate('GAME_BUILD') if fr else None
    res['relaunch_msg'] = fr.evaluate("document.getElementById('tUpdMsg').textContent") if fr else None
    # 5) descarga dañada
    make(NEW + 1, '9.%d' % (NEW + 1), bad_sha=True)
    if fr:
        fr.evaluate("updRun(true)"); pg.wait_for_timeout(1500)
        clic(pg, fr, '#updGo'); pg.wait_for_timeout(2500)
        res['bad_sha_msg'] = fr.evaluate("document.getElementById('updMsg').textContent")
        res['bad_sha_still'] = pg.evaluate("JSON.parse(localStorage.getItem('thebound.ota')).b")
    # 6) versión que necesita APK nuevo
    make(NEW + 1, '9.%d' % (NEW + 1), min_apk=999)
    if fr:
        fr.evaluate("closeModal(); updRun(true)"); pg.wait_for_timeout(1500)
        res['needs_apk'] = fr.evaluate("!!document.getElementById('updCopy')"); shot(pg)
    # 7) versión rota: rollback a la del APK
    make(NEW + 1, '9.%d' % (NEW + 1), broken=True)
    if fr:
        fr.evaluate("closeModal(); updRun(true)"); pg.wait_for_timeout(1500)
        clic(pg, fr, '#updGo'); pg.wait_for_timeout(3000)
    for i in range(2):   # dos arranques fallidos
        pg.goto(U); pg.wait_for_timeout(3000)
    res['fails_meta'] = pg.evaluate("JSON.parse(localStorage.getItem('thebound.ota'))")
    pg.goto(U); pg.wait_for_timeout(4000)
    res['rollback_frame'] = pg.evaluate("!!document.getElementById('otaFrame')")
    res['rollback_build'] = pg.evaluate('GAME_BUILD')
    res['rollback_meta'] = pg.evaluate("JSON.parse(localStorage.getItem('thebound.ota'))")
    res['rollback_slot'] = pg.evaluate("document.querySelectorAll('[data-slot]').length")
    shot(pg)
    # 8) rollback dentro de la misma sesión (60 s sin llegar al título)
    make(NEW + 2, '9.%d' % (NEW + 2), broken=True)
    pg.evaluate("closeModal(); updRun(true)"); pg.wait_for_timeout(1500)
    pg.click('#updGo'); pg.wait_for_timeout(2500)
    pg.wait_for_timeout(64000)
    # The watchdog fires after mounting; download and parent boot have their own cost.
    # Check actual recovery completion rather than sampling halfway through boot().
    pg.wait_for_function("!document.getElementById('otaFrame') && !document.getElementById('title').hidden", timeout=20000)
    res['timeout_frame'] = pg.evaluate("!!document.getElementById('otaFrame')")
    res['timeout_title'] = pg.evaluate("!document.getElementById('title').hidden")
    res['timeout_meta'] = pg.evaluate("JSON.parse(localStorage.getItem('thebound.ota'))")
    # 9) 6.56: copia comprimida dañada → descarga la normal y actualiza igual
    REQ.clear(); make(NEW + 3, '9.%d' % (NEW + 3), gz_bad=True)
    pg.evaluate("closeModal(); updRun(true)"); pg.wait_for_timeout(1500)
    pg.click('#updGo'); pg.wait_for_timeout(5000)
    res['gz_fallback'] = '/thebound.html.gz' in REQ and '/thebound.html' in REQ
    res['gz_fallback_meta'] = pg.evaluate("JSON.parse(localStorage.getItem('thebound.ota'))")
    pg.screenshot(path=out)
    res['errs'] = [e for e in errs if 'roto' not in e]
    b.close()
srv.shutdown(); shutil.rmtree(tmp)
print(json.dumps(res, ensure_ascii=False, indent=1))
