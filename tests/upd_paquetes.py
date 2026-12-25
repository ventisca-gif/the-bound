"""Prueba del «juego en paquetes» (8.26): python3 tests/upd_paquetes.py VIEJA.html
VIEJA = página de una versión anterior publicada (p. ej. git show COMMIT:update/thebound.html > vieja.html). Hace de APK: usa una de la 8.25 o anterior (o una
página completa, dist/test.html); la del actualizador desde la 8.26 ya lleva UPD_PACKS y borraría los paquetes de la hija, cosa que no pasa en un APK. Sirve update/ como GitHub y mira:
A) la versión vieja (sin paquetes) se actualiza con su propio actualizador; el juego nuevo baja los paquetes solo y las hojas cargan
B) al reabrir no se baja nada otra vez
C) versión siguiente con un solo paquete cambiado: el actualizador nuevo baja solo ese, y los registros viejos se borran
D) paquetes que fallan (404 y dañado): el juego arranca igual con la miniatura y los recupera cuando vuelven
"""
import gzip, hashlib, http.server, json, os, re, shutil, struct, sys, tempfile, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); U_ = os.path.join(ROOT, 'update')
tmp = tempfile.mkdtemp(); sd = os.path.join(tmp, 'srv'); shutil.copytree(U_, sd); apk = os.path.join(tmp, 'apk.html'); shutil.copy(sys.argv[1], apk)
REQ, MAL = [], {}
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=sd, **k)
    def end_headers(s): s.send_header('Access-Control-Allow-Origin', '*'); s.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(s, *a): pass
    def do_GET(s):
        f = s.path.split('?')[0][1:]; REQ.append(f); m = MAL.get(f)
        if m == 404: s.send_error(404); return
        if m == 'roto': b = open(os.path.join(sd, f), 'rb').read(); b = b[:-9] + bytes(9); s.send_response(200); s.send_header('Content-Length', str(len(b))); s.end_headers(); s.wfile.write(b); return
        return super().do_GET()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
V = json.load(open(os.path.join(sd, 'version.json'))); PK = [p['f'] for p in V['packs']]
def siguiente():   # build + 1 con el último paquete cambiado
    p = V['packs'][-1]; b = open(os.path.join(sd, p['f']), 'rb').read(); n = struct.unpack('<I', b[4:8])[0]; j = json.loads(b[8:8 + n]); j['extra'] = [0, 5]; j = json.dumps(j, ensure_ascii=False).encode(); b = b'TBPK' + struct.pack('<I', len(j)) + j + b[8 + n:]
    h = hashlib.sha256(b).hexdigest(); q = {'f': 'enemigos-%s.pak' % h[:12], 'n': len(b), 'h': h}; open(os.path.join(sd, q['f']), 'wb').write(b)
    t = open(os.path.join(sd, 'thebound.html'), 'rb').read(); t = t.replace(p['f'].encode(), q['f'].encode()).replace(('"n": %d, "h": "%s"' % (p['n'], p['h'])).encode(), ('"n": %d, "h": "%s"' % (q['n'], q['h'])).encode())
    t, k = re.subn(rb'GAME_BUILD=\d+', b'GAME_BUILD=%d' % (V['build'] + 1), t, count=1); assert k == 1
    z = gzip.compress(t, 1, mtime=0); open(os.path.join(sd, 'thebound.html'), 'wb').write(t); open(os.path.join(sd, 'thebound.html.gz'), 'wb').write(z)
    v = dict(V, build=V['build'] + 1, ver='9.99', size=len(t), sha256=hashlib.sha256(t).hexdigest(), gzSize=len(z), gzSha256=hashlib.sha256(z).hexdigest(), packs=V['packs'][:-1] + [q]); open(os.path.join(sd, 'version.json'), 'w').write(json.dumps(v)); return q['f'], h
HOJA = """async ids => { const o = {}; for (const id of ids) { PX3.lu[id] = performance.now(); px3Load(id); const t = performance.now(); while (PX3.st[id] !== 2 && performance.now() - t < 6000) await new Promise(r => setTimeout(r, 30)); o[id] = PX3.st[id] || 0; } return o; }"""
res, errs = {}, []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); ctx = b.new_context(viewport={'width': 900, 'height': 500}); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200])); url = 'file://' + apk + '?upd=http://127.0.0.1:%d/' % srv.server_address[1]
    def hijo(build, seg=40):
        for _ in range(seg * 4):
            for f in pg.frames[1:]:
                try:
                    if f.evaluate("typeof GAME_BUILD !== 'undefined' && typeof PK !== 'undefined' && !document.getElementById('title').hidden && GAME_BUILD") == build: return f
                except Exception: pass
            pg.wait_for_timeout(250)
        raise SystemExit('no arrancó la %s' % build)
    def listos(f, n, seg=30):
        for _ in range(seg * 4):
            if f.evaluate('Object.keys(PK.ok).length') == n: return True
            pg.wait_for_timeout(250)
        return False
    KS = "updIdbDo('readonly', st => st.getAllKeys()).then(k => [k.length, k.filter(x => !String(x).includes('/'))])"
    # A) con los paquetes caídos al principio (404 y dañado): arranca igual
    MAL.update({PK[0]: 404, PK[-1]: 'roto'}); pg.goto(url); pg.wait_for_timeout(1500); pg.evaluate("localStorage.setItem('thebound.seen', '999')"); res['base'] = pg.evaluate('GAME_BUILD')
    pg.evaluate("async () => { const j = await updCheck(); await updDownload(j, () => { }); }"); pg.goto(url); f = hijo(V['build']); pg.wait_for_timeout(1500)
    res['D_ok_parcial'] = f.evaluate('Object.keys(PK.ok)'); res['D_hoja_sin_paquete'] = f.evaluate("() => { px3Load('oso'); const A = px3Atlas('oso'), c = mkCanvas(200, 200); px3Blit(c.getContext('2d'), A, 0, 0, 0, 0, 100, 100); return [PX3.st.oso || 0, A.img === A.mini, c.getContext('2d').getImageData(0, 0, 200, 200).data.some(v => v)]; }")
    MAL.clear(); f.evaluate("() => { PK.wait = 0; pkEnsure(); }"); res['D_recupera'] = listos(f, len(PK)); ids = ['astado', 'ent', 'araña_mastil', 'oso', 'sv_zombi']; res['A_hojas'] = f.evaluate(HOJA, ids); res['A_claves'] = f.evaluate(KS)
    # B) reabrir: nada nuevo que bajar
    REQ.clear(); pg.goto(url); f = hijo(V['build']); res['B_ok'] = listos(f, len(PK)); res['B_hojas'] = f.evaluate(HOJA, ids); res['B_pedidos'] = [r for r in REQ if r.endswith('.pak')]
    # C) versión siguiente, un paquete cambiado
    nf, nh = siguiente(); REQ.clear(); res['C_falta'] = f.evaluate("async () => { const j = await updCheck(); let m = 0, mal = 0; const n = j.need; await updDownload(j, p => { if (p < m - 1e-9 || p > 1.0001) mal++; m = p; }); return [n, mal, Math.round(m * 100)]; }"); res['C_pedidos'] = sorted(set(r for r in REQ if r.endswith('.pak'))); res['C_solo_el_nuevo'] = res['C_pedidos'] == [nf]
    REQ.clear(); pg.goto(url); f = hijo(V['build'] + 1); res['C_ok'] = listos(f, len(PK)); pg.wait_for_timeout(1500); res['C_hojas'] = f.evaluate(HOJA, ids); k = f.evaluate(KS); res['C_claves'] = k; res['C_limpio'] = ('pk:' + V['packs'][-1]['h'][:16]) not in k[1] and ('pk:' + nh[:16]) in k[1]; res['C_sin_bajar_otra_vez'] = not [r for r in REQ if r.endswith('.pak')]
    f.evaluate("updClear()"); pg.wait_for_timeout(500); res['volver_al_APK'] = f.evaluate(KS); res['errs'] = errs; b.close()
srv.shutdown(); shutil.rmtree(tmp); print(json.dumps(res, ensure_ascii=False, indent=1))
