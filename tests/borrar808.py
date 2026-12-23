"""Prueba de «Eliminar cuenta y datos» (8.08). Sin red real: Firebase y Supabase se simulan.
Uso: python3 tests/borrar808.py file://$PWD/dist/test.html [carpeta_capturas]
"""
import sys, json, os, re
from playwright.sync_api import sync_playwright
url = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else None
LOG = []
def fb(route):
    r = route.request; u = r.url; m = r.method; LOG.append([m, re.sub(r'^https://[^/]+/', '', u), r.post_data])
    body = 'null'
    if m == 'GET' and 'shallow=true' in u:
        if re.search(r'/ev/[a-z]+\.json', u): body = '{"2900":true,"2901":true}'
        elif '/ml/' in u: body = '{"m1":true}'
        elif '/cm/' in u: body = '{}'
    route.fulfill(status=200, content_type='application/json', body=body)
def sb(route):
    r = route.request; LOG.append(['RPC', r.url.split('/rpc/')[-1], r.post_data]); route.fulfill(status=200, content_type='application/json', body='"ok"')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium', args=['--allow-file-access-from-files'])
    pg = b.new_page(viewport={'width': 900, 'height': 640}, device_scale_factor=2)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.on('console', lambda m: m.type == 'error' and ('hook' in m.text or 'Error' in m.text) and errs.append(m.text[:300]))
    pg.route('**/*firebaseio.com/**', fb); pg.route('**/*supabase.co/**', sb)
    pg.goto(url); pg.wait_for_timeout(2500)
    res = {}
    # cuenta con un héroe en un gremio (último miembro) y restaurante en el de otro, código de nube y fila del top
    pg.evaluate("""() => { const L = accList(), s = 'salt1'; L[accId('Prueba')] = { n: 'Prueba', h: accHash('abcd', s), s, at: Date.now() }; accSave(L);
      storage.set('thebound.acc.prueba.s0', JSON.stringify({ name: 'Heroe', lv: 50, cls: 'warrior', clan: { id: 'c1', own: 1 }, rest: { o: 'a:otro:xx' } }));
      storage.set('thebound.acc.prueba.last', '0'); storage.set('thebound.nube.prueba', JSON.stringify({ code: 'K7QF92MX', secret: 'S'.repeat(24) }));
      const R = hrsList(); R[del8Id('Prueba')] = { n: 'Heroe', h: 999, lv: 50 }; storage.set('thebound.rank', JSON.stringify(R));
      storage.set(SAVE_KEY, JSON.stringify({ name: 'Invitado', lv: 3 })); accLogin('Prueba'); }""")
    pg.wait_for_timeout(300)
    res['botonTitulo'] = pg.locator('#del8Open').inner_text()
    pg.click('#del8Open'); pg.wait_for_timeout(300)
    if out: os.makedirs(out, exist_ok=True); pg.screenshot(path=out + '/1_formulario.png')
    pg.click('#del8Go'); res['sinCasilla'] = pg.locator('#accMsg').inner_text()
    pg.check('#del8C'); pg.fill('#del8P', 'mala'); pg.click('#del8Go'); res['malaClave'] = pg.locator('#accMsg').inner_text()
    res['aunExiste'] = pg.evaluate("() => !!accList().prueba")
    pg.fill('#del8P', 'abcd'); pg.click('#del8Go'); pg.wait_for_timeout(2500)
    res['despues'] = pg.evaluate("""() => { const ks = []; for (let i = 0; i < localStorage.length; i++) ks.push(localStorage.key(i));
      return { cuenta: !!accList().prueba, ACC, clavesCuenta: ks.filter(k => k.indexOf('thebound.acc.prueba') === 0), nube: storage.get('thebound.nube.prueba'), rank: !!hrsList()[del8Id('Prueba')], delq: storage.get('thebound.delq'), invitadoIntacto: !!storage.get(SAVE_KEY) }; }""")
    me = 'a:prueba:' + pg.evaluate("() => hrsShort('salt1')")
    paths = set()
    for m, u, d in LOG:
        if m == 'PATCH' and d:
            for k in json.loads(d): paths.add(k)
        if m == 'DELETE': paths.add(u.replace('.json', ''))
    need = ['top/' + me, 'lk/' + me, 'ev/ti/' + me, 'ev/rs/' + me, 'ev/wb/2900/' + me, 'ev/fe/2901/' + me, 'ml/' + me + '/m1', 'cm/c1/' + me, 'cl/c1', 'cc/c1', 'ev/rs/a:otro:xx/m/' + me]
    res['firebaseFalta'] = [x for x in need if x not in paths]
    res['rpc'] = [x[1] for x in LOG if x[0] == 'RPC']
    if out: pg.screenshot(path=out + '/2_borrada.png')
    # invitado
    pg.click('#del8Open'); pg.wait_for_timeout(200); res['tituloInvitado'] = pg.locator('.del8 b').first.inner_text()
    pg.check('#del8C'); pg.click('#del8Go'); pg.wait_for_timeout(2000)
    res['invitadoBorrado'] = pg.evaluate("() => !storage.get(SAVE_KEY)")
    # sin red: queda pendiente y se reintenta
    pg.unroute('**/*firebaseio.com/**'); pg.route('**/*firebaseio.com/**', lambda r: r.abort())
    pg.evaluate("""() => { const L = accList(), s = 'salt2'; L[accId('Otra')] = { n: 'Otra', h: accHash('abcd', s), s, at: Date.now() }; accSave(L); storage.set('thebound.acc.otra.s0', JSON.stringify({ name: 'H2' })); accLogin('Otra'); }""")
    pg.wait_for_timeout(200); pg.click('#del8Open'); pg.wait_for_timeout(200); pg.fill('#del8P', 'abcd'); pg.check('#del8C'); pg.click('#del8Go'); pg.wait_for_timeout(2500)
    res['sinRed'] = pg.evaluate("() => ({ cuenta: !!accList().otra, pendientes: JSON.parse(storage.get('thebound.delq') || '[]').length, aviso: (document.querySelector('#xmsg, .xmsg, #modal') || {}).innerText || '' })")
    if out: pg.screenshot(path=out + '/3_sin_red.png')
    # en partida: Ajustes tiene el botón y lleva al formulario
    pg.evaluate("() => storage.del('thebound.delq')")
    pg.goto(url); pg.wait_for_timeout(2500); pg.click('#tNew'); pg.wait_for_timeout(400); pg.fill('#ccName', 'Sergio'); pg.click('#ccGo'); pg.wait_for_timeout(1500)
    try: pg.click('#introOk', timeout=2000)
    except Exception: pass
    pg.evaluate("() => { try { closeModal(); closeDialog(); } catch (e) { } }")
    res['ajustes'] = pg.evaluate("() => { const B = document.createElement('div'); document.body.appendChild(B); renderOpts(B); const b = B.querySelector('#oDel8'); const r = !!b; if (b) b.click(); return r; }")
    try: pg.wait_for_selector('.del8', timeout=15000); res['abreFormulario'] = True
    except Exception: res['abreFormulario'] = False
    if out: pg.screenshot(path=out + '/4_desde_ajustes.png')
    print(json.dumps(res, ensure_ascii=False, indent=1)); print('ERRS', errs[:10]); b.close()
