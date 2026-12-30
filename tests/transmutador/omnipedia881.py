"""8.81: Omnipedia del teléfono. python3 tests/transmutador/omnipedia881.py file://$PWD/dist/test.html"""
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
    # un transmutador que aún no tiene nada, para ver lo bloqueado
    E("() => { G.P.tmAdn = {}; G.P.lv = 400; telAbre(''); }"); pg.click('[data-ap=omni]'); pg.wait_for_timeout(500)
    ok('la portada cuenta todas las formas', E("[...document.querySelectorAll('.op-li button[data-k]')].filter(b => b.dataset.k && b.dataset.k[0] !== '@').length === TM_FORM_IDS.length"))
    faltan = E("""() => { const m = []; for (const k of TM_FORM_IDS) { opIr(k); const A = document.querySelector('.op-ar'), t = A.textContent; if (!OP_TXT[k]) m.push(k + ' sin resumen'); if (/undefined|null|NaN/.test(t)) m.push(k + ' texto roto'); if (A.querySelectorAll('.op-te li').length !== tmTodas(k).length || [...A.querySelectorAll('.op-te small')].some(x => !x.innerHTML.includes('<br>'))) m.push(k + ' técnica sin explicar'); if (!A.querySelector('.op-lz')) m.push(k + ' sin retrato');
        if ((TM_FORMS[k].fus || []).some(q => !A.querySelector(`[data-ir="${q}"]`))) m.push(k + ' sin sus partes'); if (tmFalta(k) && !A.querySelector('[data-lleva]')) m.push(k + ' sin Llévame'); } return m; }"""); ok(f'cada forma tiene su artículo completo {faltan}', not faltan)
    E("OP.f = 0; telAbre('omni')"); pg.click('.op-li [data-k="ascua"]'); pg.click('.op-ar [data-ir="volcan"]'); ok('los enlaces llevan a otro artículo', E("OP.id") == 'volcan')
    E("telAbre('')"); a = E("OP.id"); E("onAndroidBack()"); c = E("OP.id"); E("onAndroidBack()"); ok('volver: artículo anterior, portada y apps', a == 'ascua' and c == '' and E("TEL.app === '' && TEL.on"))
    pg.click('[data-ap=omni]'); pg.fill('.op-bu input', 'CEFIRO'); ok('buscar sin acentos', 'cefiro' in E("[...document.querySelectorAll('.op-li button')].map(b => b.dataset.k)")); pg.fill('.op-bu input', 'zzzz'); ok('buscar algo que no existe avisa', E("!!document.querySelector('.op-li p')")); pg.fill('.op-bu input', ''); pg.click('.op-fi [data-f="2"]'); ok('filtro de fusiones', E("[...document.querySelectorAll('.op-li button')].every(b => TM_FORMS[b.dataset.k].fus)"))
    x0 = E("[G.P.x, G.P.y]"); pg.click('.op-bu input'); pg.keyboard.type('wasd'); pg.wait_for_timeout(300); ok('escribir no mueve al personaje', E("[G.P.x, G.P.y]") == x0)
    pin = 'const c = document.querySelector(".op-lz"); const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 200) { n++; break; } return n / c.height;'; mal_r = []
    for k in E("TM_FORM_IDS"):
        E(f"opIr('{k}')"); v = 0
        for _ in range(12):
            pg.wait_for_timeout(150); v = E("() => { %s }" % pin)
            if v > .5: break
        if v <= .5: mal_r.append((k, round(v, 3)))
    ok(f'todos los retratos se ven y llenan su cuadro {mal_r}', not mal_r)
    E("G.P.tmAdn = {}; opIr('bolido')"); pg.click('.op-ar [data-lleva]'); ok('Llévame enciende la flecha y cierra el teléfono', E("tmGuiaOn() === 'bolido' && !TEL.on"))
    ok(f'sin errores {pg.errs[:2]}', not pg.errs); b.close()
print('MAL' if mal else 'TODO BIEN'); sys.exit(mal)
