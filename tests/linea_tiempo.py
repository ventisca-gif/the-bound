# 8.65 · Línea del tiempo: python3 tests/linea_tiempo.py file://$PWD/dist/test.html [carpeta de capturas] [idioma]
import sys
from playwright.sync_api import sync_playwright
U = sys.argv[1]; OUT = sys.argv[2] if len(sys.argv) > 2 else None; LG = sys.argv[3] if len(sys.argv) > 3 else 'es'; mal = []
def ok(n, c): print('ok ' if c else 'MAL', n); c or mal.append(n)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(viewport={'width': 915, 'height': 412}, device_scale_factor=2 if OUT else 1); er = []
    pg.on('pageerror', lambda e: er.append(str(e)[:300])); pg.add_init_script("try{const k='thebound.settings',s=JSON.parse(localStorage[k]||'{}');s.lang='%s';localStorage[k]=JSON.stringify(s);localStorage['thebound.lang']='%s'}catch(e){}" % (LG, LG))
    pg.goto(U); pg.wait_for_timeout(2500); pg.click('#tNew'); pg.fill('#ccName', 'Ana'); pg.click('#ccGo'); pg.wait_for_timeout(1200)
    print('idioma', pg.evaluate("typeof LANG!=='undefined'?LANG:SETTINGS.lang"))
    pg.evaluate("()=>{closeModal();const P=G.P;P.cls='mago';P.lv=130;calcStats(P);P.ifr=1e9;SETTINGS.autoQ=false;for(let i=1;i<19;i++)P.quests.done['q'+i]=1;delete P.quests.active.q1;acceptQuest('q19');P.xm={st:6,rn:{},rod:{}}}")
    vis = lambda s: pg.evaluate("s=>{const e=document.querySelector(s);return !!e&&!e.hidden&&e.getClientRects().length>0}", s)
    pg.evaluate("$('#hbBook').click()"); ok('Misiones abre primero la línea del tiempo', vis('#ltv') and not vis('#panel')); ok('juego en pausa', pg.evaluate("G.paused"))
    PL = 'play' in U; ok('45 capítulos, 6 de Navidad y Dawn aparte', pg.evaluate("[LTS.L.filter(e=>e.h).length,LTS.L.filter(e=>e.p===LTP.length).length,LTS.L.length]+''") == ('45,6,51' if PL else '45,6,63'))
    ok('el de ahora es el 13', pg.evaluate("LTS.L.find(e=>e.id===LTS.sel).n") == 13)
    pg.wait_for_function("document.querySelectorAll('.lte.ok').length>=LTS.L.length", timeout=60000); ok('todos los retratos', True)
    if OUT:
        for i in range(pg.evaluate('LTP.length+1')): pg.evaluate(f"document.querySelector('.lts').scrollTop=document.querySelector('.ltz[data-p=\"{i}\"]').offsetTop"); pg.wait_for_timeout(200); pg.screenshot(path=f'{OUT}/{LG}{i}.png')
    pg.evaluate("ltElegir('p32')"); ok('bloqueado: no cuenta todo', len(pg.inner_text('.ltd .ltr')) < len(pg.evaluate("LTS.L.find(e=>e.id==='p32').x")) and '???' in pg.inner_text('.ltm'))
    if OUT: pg.screenshot(path=f'{OUT}/{LG}b.png')
    pg.click('#ltMis'); ok('el botón abre el menú de misiones', vis('#panel') and not vis('#ltv') and vis('.qL'))
    if OUT: pg.wait_for_timeout(200); pg.screenshot(path=f'{OUT}/{LG}m.png')
    pg.click('[data-qf=side]'); ok('las pestañas del menú siguen igual', vis('.qL') and not vis('#ltv')); pg.evaluate("qFilt='all'")
    pg.click('.ltvolver'); ok('vuelve a la línea del tiempo', vis('#ltv') and not vis('#panel'))
    pg.click('[data-ltq=q19]'); ok('misión activa abierta en el menú', pg.evaluate("qSel") == 'q19' and vis('.ltcap')); pg.click('.ltcap'); ok('de la misión a su capítulo', pg.evaluate("LTS.sel") == 'p22')
    pg.evaluate("ltElegir('p10')"); pg.click('[data-ltq=q1]'); ok('misión hecha abierta en Hechas', pg.evaluate("qFilt==='done'&&!!qDoneSel")); pg.evaluate("qFilt='all'")
    pg.evaluate("closePanel()"); ok('al cerrar, sigue el juego', not pg.evaluate("G.paused"))
    pg.evaluate("openPanel('inv')"); ok('los demás menús, como siempre', vis('#panel') and not vis('#ltv')); pg.evaluate("closePanel();openPanel('quest')"); pg.keyboard.press('Escape'); ok('Escape la cierra', not vis('#ltv') and not vis('#panel') and not pg.evaluate("G.paused"))
    pg.evaluate("openPanel('quest')"); pg.click('.ltx'); ok('la X la cierra', not vis('#ltv') and not pg.evaluate("G.paused"))
    pg.evaluate("openPanel('quest');window.onAndroidBack()"); ok('Atrás de Android la cierra', not vis('#ltv') and not vis('#panel'))
    for lv, d in ((1, 0), (400, 1)):
        pg.evaluate("([lv,d])=>{const P=G.P;P.lv=lv;P.xm=undefined;P.quests.active={};P.quests.done={};if(d)for(const k in QUESTS)P.quests.done[k]=1;openPanel('quest')}", [lv, d]); ok(f'abre con nivel {lv}', vis('#ltv')); print('   ', pg.inner_text('.ltd h4'), '|', pg.inner_text('.ltp small')); pg.evaluate("ltCerrar()")
    c = pg.context.new_cdp_session(pg); c.send('Emulation.setCPUThrottlingRate', {'rate': 4}); t = pg.evaluate("()=>{const t=performance.now();ltAbrir();document.querySelector('#ltv').offsetHeight;return Math.round(performance.now()-t)}"); print('abrir con CPU x4:', t, 'ms'); ok('abre rápido', t < 700)
    ok('sin errores', not er); print(er[:4]); b.close()
print('FIN', len(mal)); sys.exit(bool(mal))
