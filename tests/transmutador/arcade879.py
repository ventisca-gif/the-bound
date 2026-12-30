"""8.79: teléfono, trajes, STAR ARCADE y contraataque. python3 tests/transmutador/arcade879.py file://$PWD/dist/test.html"""
import sys; from playwright.sync_api import sync_playwright
def abre(p, cls):
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_context(viewport={'width': 915, 'height': 412}, has_touch=True, is_mobile=True).new_page(); pg.errs = []
    pg.on('pageerror', lambda e: pg.errs.append(str(e)[:200])); pg.goto(sys.argv[1]); pg.wait_for_timeout(2500); pg.click('#tNew'); pg.wait_for_timeout(300); pg.locator(f'[data-c="{cls}"]').click(); pg.fill('#ccName', 'Prueba'); pg.click('#ccGo'); pg.wait_for_timeout(1200)
    pg.evaluate("""() => { try { closeModal(); closeDialog(); } catch (e) { } const P = G.P; P.tmIni = 0; P.lv = 400; calcStats(P); P.hp = P.S.maxhp; P.tmAdn = Object.fromEntries(Object.keys(TM_ADN).map(k => [k, 1])); }"""); pg.wait_for_timeout(400); return b, pg
mal = 0
def ok(t, v):
    global mal; mal += not v; print('  ok' if v else 'MAL', t)
with sync_playwright() as p:
    b, pg = abre(p, 'transmutador'); E = pg.evaluate
    ok('el teléfono sale con el transmutador', E("!$('#bTel').hidden")); E("telAbre('trajes')"); pg.wait_for_timeout(300)
    ok('cuatro trajes, con candado y cómo se consiguen', E("document.querySelectorAll('#tmTel .tl-li button').length === 4 && !!document.querySelector('#tmTel [data-ir]')"))
    pg.locator('#tmTel [data-o="1"]').click(); ok('un traje bloqueado no se pone', E("!G.P.app.tmSk && !tmsPon('ascua','ascua_nocturna')"))
    pg.locator('#tmTel [data-ir]').click(); ok('la flecha lleva al local', E("G.P.wp && G.P.wp.t === 'STAR ARCADE' && !TEL.on"))
    E("tkD().n = 149; arCanjea('ascua_nocturna'); arCanjea('ascua_nocturna')"); ok('sin tickets no hay canje', E("!tmsMio('ascua_nocturna') && tkD().n === 149"))
    E("tkD().n = 160; arCanjea('ascua_nocturna')"); ok('el primer toque solo avisa', E("!tmsMio('ascua_nocturna')")); E("arCanjea('ascua_nocturna')"); ok('el segundo canjea y lo pone', E("tmsMio('ascua_nocturna') && tkD().n === 10 && tmsPuesto('ascua_nocturna')"))
    s = E("(() => { tmApply(G.P, true, 'ascua'); const a = JSON.stringify(G.P.S); G.P.app.tmSk = undefined; calcStats(G.P); const c = JSON.stringify(G.P.S); G.P.app.tmSk = { ascua: 'nocturna' }; return a === c; })()"); ok('el traje no cambia ninguna estadística', s)
    pg.wait_for_timeout(2500); ok('la hoja del traje está cargada', E("tmjDe(G.P).sk === 'nocturna' && !!tmjDe(G.P).bm")); ok('normApp quita lo que no existe', E("JSON.stringify(normApp({ ...G.P.app, tmSk: { ascua: 'nocturna', duplo: 'x', toString: 'y' } }).tmSk) === '{\"ascua\":\"nocturna\"}'"))
    r = E("(() => { const P = G.P, f = (t, no, src) => { P.ifr = 0; CTB.t0 = G.t - t; CTB.no = no; const D = P.S.dodge; P.S.dodge = 0; P.hp = P.S.maxhp; hurtPlayer(900, src || {}); P.S.dodge = D; return P.hp === P.S.maxhp; }; return [f(.1, 0), !f(.1, G.t + 5), !f(2, 0), !f(.1, 0, { pvp: 1 })]; })()"); ok('contraataque: a tiempo sí; en recarga, tarde o en duelo no ' + str(r), all(r))
    E("tkD().j = 0; bwEntra('bw_arcade')"); pg.wait_for_timeout(2500); ok('se entra en el STAR ARCADE', E("G.map.id === 'bw_arcade'"))
    for k in ('bai', 'caz', 'las'):
        r = E("""k => { const n = tkD().n; arEmpieza(k); const J = arJ(), D = MI_DEF.bw_arcade; for (let i = 0; i < 400; i++) D.siempre(MIX.s, .02, G.map, G.P); const v = !!arJ() || k === 'las'; if (arJ()) { arJ().pts = AR[k].meta; arFin(); } return [v, tkD().n - n]; }""", k); ok(f'{k}: dura y da tickets (primera del día ×2) {r}', r[0] and (r[1] == 24 or k == 'las'))
    r = E("(() => { arEmpieza('caz'); arJ().pts = 30; let n = tkD().n; arFin(); const a = tkD().n - n; tkD().j = 12; arEmpieza('caz'); arJ().pts = 30; n = tkD().n; arFin(); return [a, tkD().n - n]; })()"); ok(f'segunda partida 12 y pasado el tope 4 {r}', r == [12, 4])
    E("arEmpieza('bai'); G.P.x = 336; G.P.y = 300"); E("for (let i = 0; i < 260; i++) MI_DEF.bw_arcade.siempre(MIX.s, .02, G.map, G.P)"); ok('salirse de la pista acaba la partida', E("!arJ()"))
    E("arEmpieza('las'); setMap(worldMap ? worldMap : G.maps.world, 100, 100)") if E("typeof worldMap !== 'undefined'") else E("arEmpieza('las'); exitInterior()"); pg.wait_for_timeout(2000); ok('al salir del local no queda nada en marcha', E("!arJ() && !document.body.classList.contains('arjue')"))
    ok('sin errores ' + str(pg.errs[:3]), not pg.errs); b.close()
    b, pg = abre(p, 'guerrero'); ok('otra clase no tiene teléfono', pg.evaluate("!$('#bTel') || $('#bTel').hidden")); ok('ni puede canjear trajes', pg.evaluate("(tkD().n = 999, arCanjea('ascua_nocturna'), arCanjea('ascua_nocturna'), !tmsMio('ascua_nocturna'))")); ok('sin errores ' + str(pg.errs[:3]), not pg.errs); b.close()
print('TODO BIEN' if not mal else f'{mal} MAL')
