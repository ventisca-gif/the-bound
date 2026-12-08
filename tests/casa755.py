# Prueba de modelos de casa y ala nueva (7.55). uso: python3 tests/casa755.py file://$PWD/dist/test.html [carpeta_capturas]
import sys, json, os
from playwright.sync_api import sync_playwright
URL = sys.argv[1]; OUT = sys.argv[2] if len(sys.argv) > 2 else None
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--allow-file-access-from-files']); pg = b.new_page(viewport={'width': 1000, 'height': 560}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.goto(URL); pg.wait_for_timeout(2500); pg.click('#tNew'); pg.wait_for_timeout(400); pg.fill('#ccName', 'Sergio'); pg.click('#ccGo'); pg.wait_for_timeout(1500); pg.click('#introOk'); pg.wait_for_timeout(400)
    ev = pg.evaluate; R = {}
    def shot(n):
        if OUT: os.makedirs(OUT, exist_ok=True); pg.screenshot(path=os.path.join(OUT, n + '.png'))
    # darle una casa y entrar
    R['casa'] = ev("""(()=>{ const P=G.P; P.gold=5e6; P.lv=100; const id=Object.keys(HOUSES).find(k=>/^casa_a/.test(k))||Object.keys(HOUSES)[0]; P.homes=P.homes||{}; P.homes[id]={f:{},lv:1}; window._hid=id;
      P.inside=id; const M=makeHome(id); setMap(M, 14*16+8, 18*16+10, 'up'); return [id, G.map.id, G.map.w, G.map.objs.some(o=>o.xact==='casa5')]; })()""")
    pg.wait_for_timeout(600)
    for mdl in [1, 3]:
        ev(f"casa5Open(), document.querySelector('[data-c5=\"{mdl}\"]').click(), 1"); pg.wait_for_timeout(1500)
        R[f'modelo{mdl}'] = ev("[homeCfg(_hid).model, G.map.objs.some(o=>o.xact==='ala5go'), G.P.gold]")
        ev("ala5Go(_hid), 1"); pg.wait_for_timeout(1500)
        R[f'ala{mdl}'] = ev("[G.map.id, G.map.w, G.map.h, G.map.objs.filter(o=>o.xact==='ala5m').length, G.map.objs.filter(o=>o.k==='plot').length]")
        shot(f'c{mdl}_patio')
        ev("(()=>{const o=G.map.objs.find(o=>o.xact==='ala5m'); G.P.x=o.px; G.P.y=o.py+20; G.P.dir='up'; return 1})()"); pg.wait_for_timeout(700); shot(f'c{mdl}_taller')
        if mdl == 1:
            R['maquina'] = ev("""(()=>{ giveItem('uva', 7); const o=G.map.objs.find(o=>o.xact==='ala5m'&&o.mk==='keg'); ala5Use(o); document.querySelector('[data-a5]').click(); const s=ala5St(o); const lab1=XACT.ala5m[0](o); s.t=Date.now()-1; const lab2=XACT.ala5m[0](o); ala5Use(o); return [lab1, lab2, countItem('uva'), countItem('ala_vino')]; })()""")
        ev("XACT.ala5back[2](), 1"); pg.wait_for_timeout(1500)
        R[f'vuelta{mdl}'] = ev("G.map.id")
    # guardar y recargar estando en el ala
    ev("ala5Go(_hid), 1"); pg.wait_for_timeout(1500)
    R['recarga'] = ev("(()=>{ delete G.maps[G.P.inside]; const M=makeInterior(G.P.inside); return [M.id, M.w]; })()")
    R['errores'] = errs[:5]
    print(json.dumps(R, ensure_ascii=False, indent=1)); b.close()
