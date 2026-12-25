# Restablecer los puntos de estadísticas (8.32): python3 tests/puntos.py URL [captura.png]
import sys, json; from playwright.sync_api import sync_playwright
url = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else None; mal = []
def ok(n, c, x=''): print(('OK  ' if c else 'MAL ') + n, x if not c else '', flush=True); c or mal.append(n)
Q = "(()=>{const P=G.P;return {a:P.attr,p:P.apts,g:P.gold,hp:P.hp,mx:P.S.maxhp,atk:P.S.atk}})()"; tot = lambda s: sum(s['a'].values()) + s['p']
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(viewport={'width': 1000, 'height': 560}, device_scale_factor=2 if out else 1); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200]))
    pg.goto(url); pg.wait_for_timeout(1500); pg.click('#tNew'); pg.wait_for_timeout(300); pg.fill('#ccName', 'Ana'); pg.click('#ccGo'); pg.wait_for_timeout(2500); pg.evaluate("()=>{try{closeModal();closeDialog()}catch(e){}}")
    pg.evaluate("()=>{G.P.lv=1; openPanel('char')}"); ok('a nivel 1 no sale', pg.locator('[data-rp]').count() == 0)
    # sube de verdad con experiencia hasta el 60 y gasta los puntos de cualquier manera
    pg.evaluate("()=>{closePanel();const P=G.P;let n=0;while(P.lv<60&&n++<9000)gainXp(xpToNext(P.lv)-P.xp);const k=['str','int','dex','vit'];while(P.apts>5){P.attr[k[P.apts%4]]++;P.apts--}calcStats(P);P.gold=99999;P.hp=P.S.maxhp/2}")
    s0 = pg.evaluate(Q); lv = pg.evaluate('G.P.lv')
    pg.evaluate("openPanel('char')"); pg.click('[data-rp]'); pg.wait_for_timeout(100); pg.click('[data-rp]'); s = pg.evaluate(Q); ok('sin 100.000 de oro no hace nada', all(s[k] == s0[k] for k in 'apg'), [s0, s])
    pg.evaluate("G.P.gold=350000"); pg.evaluate("renderPanel()"); pg.click('[data-rp]'); s = pg.evaluate(Q); ok('un solo toque no gasta: pide confirmar', s['g'] == 350000 and s['a'] == s0['a'] and 'eguro' in pg.inner_text('[data-rp]'), s)
    pg.click('[data-rp]'); s1 = pg.evaluate(Q); ok('devuelve 3 puntos por nivel', s1['p'] == 3 * (lv - 1), s1); ok('cobra 100.000 una vez', s1['g'] == 250000, s1['g']); ok('ni gana ni pierde puntos', tot(s0) == tot(s1), [s0, s1]); ok('la vida sigue a la mitad', abs(s1['hp'] / s1['mx'] - .5) < .02, s1)
    if out: pg.wait_for_timeout(300); pg.locator('.attrs').scroll_into_view_if_needed(); pg.screenshot(path=out)
    pg.click('[data-rp]'); pg.wait_for_timeout(100); pg.click('[data-rp]'); s = pg.evaluate(Q); ok('repetir sin haber repartido no cobra', s['g'] == 250000 and s['p'] == s1['p'], s)
    for n, k, esp in (('1', 'str', 1), ('10', 'dex', 10), ('100', 'vit', 100)):
        a = pg.evaluate(Q); pg.click(f'[data-rpn="{n}"]'); pg.click(f'.plus[data-a={k}]'); c = pg.evaluate(Q); ok(f'+{n} pone {esp}', c['a'][k] - a['a'][k] == esp and a['p'] - c['p'] == esp, [a, c])
    pg.click('[data-rpn="0"]'); pg.click('.plus[data-a=int]'); c = pg.evaluate(Q); ok('Todos los pone todos', c['p'] == 0 and tot(c) == tot(s1), c); x = pg.evaluate("()=>{const a=G.P.S.atk,h=G.P.S.maxhp;calcStats(G.P);return [a,h,G.P.S.atk,G.P.S.maxhp]}"); ok('las estadísticas quedan calculadas', x[0] == x[2] and x[1] == x[3], x)
    pg.click('[data-rp]'); pg.click('[data-rp]'); s = pg.evaluate(Q); ok('segunda vez: mismo resultado', s['p'] == s1['p'] and s['a'] == s1['a'] and s['g'] == 150000, s)
    # subir después de restablecer sigue igual que si no se hubiera hecho; y en todas las clases
    r = pg.evaluate("""()=>{closePanel();const P=G.P,o=[];const c0=P.cls;for(const c in CLASSES){if(!CLASSES[c].grow)continue;P.cls=c;P.lv=1;P.xp=0;P.attr=Object.assign({},CLASSES[c].base);P.attrF=null;P.apts=0;let n=0;while(P.lv<130&&n++<9000)gainXp(xpToNext(P.lv)-P.xp);const A=JSON.stringify(P.attr),t=P.apts,l=P.lv;P.attr.str+=P.apts;P.apts=0;P.gold=1e6;P.dead=false;const k=rpDo();if(!k||JSON.stringify(P.attr)!==A||P.apts!==3*(l-1)||P.gold!==9e5)o.push([c,k,A,JSON.stringify(P.attr),P.apts,t]);}P.cls=c0;calcStats(P);G.parts.length=0;if(G.fx)G.fx.length=0;return o}   /* 1.500 niveles de golpe dejan miles de chispas */"""); ok('todas las clases: exacto', not r, r)
    s = pg.evaluate("()=>{const P=G.P,n0=P.lv,a=P.apts;gainXp(xpToNext(P.lv)-P.xp);const b=rpBase(P.cls,P.lv);return [P.lv>n0,P.apts-a]}"); ok('al subir de nivel da 3 más', s[1] == 3, s)
    pg.evaluate("()=>{saveGame&&saveGame()}"); er2 = pg.evaluate("()=>{const o=serializeP?serializeP(G.P):null;return o?[o.apts,o.attr.str]:0}"); ok('se guarda', er2 and er2[0] == pg.evaluate('G.P.apts'), er2)
    pg.evaluate("()=>{uitSet('dofus');G.P.gold=5e5;G.P.attr.str+=9;G.P.apts-=9;openPanel('inv')}"); pg.wait_for_timeout(400); n = pg.locator('#uitFicha [data-rp]').count(); ok('también en la ficha del tema con Características', n == 1, n)
    if n:
        if out: pg.screenshot(path=out.replace('.png', '_f.png'))
        a = pg.evaluate(Q); pg.click('#uitFicha [data-rpn="10"]'); pg.click('#uitFicha .uplus[data-a=vit]'); c = pg.evaluate(Q); ok('ficha: +10', a['p'] - c['p'] == 10 and c['a']['vit'] - a['a']['vit'] == 10, [a, c]); pg.click('#uitFicha [data-rp]'); pg.click('#uitFicha [data-rp]'); c = pg.evaluate(Q); ok('ficha: restablece', c['g'] == 400000 and c['p'] == pg.evaluate('3*(G.P.lv-1)'), c)
    ok('sin errores', not er, er); b.close()
print('MAL: ' + json.dumps(mal, ensure_ascii=False) if mal else 'TODO OK'); sys.exit(bool(mal))
