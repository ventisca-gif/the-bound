"""8.87 (APK): Brazalete Génesis: evoluciona a nivel 700, batería de 5 minutos, verde al recargar y el antiguo en el teléfono.
python3 tests/genesis887.py file://$PWD/dist/test.html [carpeta de capturas]"""
import sys; from playwright.sync_api import sync_playwright
U=sys.argv[1]; O=sys.argv[2] if len(sys.argv)>2 else ''; mal=[]
def ok(n,v,d=''):
    print(('ok  ' if v else 'MAL ')+n,d if not v else '',flush=True); v or mal.append(n)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg=b.new_page(viewport={'width':915,'height':412},device_scale_factor=2 if O else 1); er=[]
    pg.on('pageerror',lambda e:er.append(str(e)[:200])); pg.on('console',lambda m:er.append(m.text[:300]) if m.type=='error' and 'net::' not in m.text and 'load resource' not in m.text else None)
    w=pg.wait_for_timeout; q=pg.evaluate; s=lambda n: O and pg.screenshot(path=f'{O}/{n}.png')
    pg.goto(U); w(2300); pg.click('#tNew'); w(300); pg.locator('[data-c="transmutador"]').click(); pg.fill('#ccName','Ana'); pg.click('#ccGo'); w(1300)
    q("()=>{closeModal();BOT97.cap=0;bot97Tick=()=>{};const P=G.P;P.tmIni=0;P.lv=699;calcStats(P);P.hp=P.S.maxhp;P.ifr=1e9;G.time=720}"); w(1500)
    B="()=>document.querySelector('[data-tm-main]').classList.contains('gen')"
    ok('a 699 sigue el de siempre y dura 3 minutos',not q(B) and q("()=>tmbUso(G.P)")==180)
    q("()=>telAbre('brazalete')"); w(500); ok('a 699 el nuevo sale bloqueado',q("()=>document.querySelector('.ge [data-g=\"1\"]').disabled&&document.querySelector('.ge [data-g=\"0\"]').getAttribute('aria-pressed')==='true'")); s('b0'); q("()=>telAbre(null)")
    q("()=>{G.P.lv=700;calcStats(G.P)}"); w(1000); ok('a 700 sale la evolución, sin parar el juego',q("()=>!!document.querySelector('.gen-ev')&&!G.paused")); r=q("()=>{const a=document.querySelector('[data-tm-main]').getBoundingClientRect(),L=[...document.querySelectorAll('.gen-ev>*')].map(e=>[e.offsetWidth,e.offsetHeight]),d=document.querySelector('.gen-ev').getBoundingClientRect();return [Math.hypot(d.left-a.left-a.width/2,d.top-a.top-a.height/2)<4,Math.max(...L.flat())]}"); ok('pequeña y encima del botón, no en toda la pantalla',r[0] and r[1]<140,r); s('b1'); w(700); s('b2'); w(2400)
    ok('termina sola y se queda puesto',q("()=>!document.querySelector('.gen-ev')&&G.P.bzg.v===1&&G.P.app.tmGz===1") and q(B)); s('b3'); ok('5 minutos',q("()=>tmbUso(G.P)")==300)
    ok('la mejora de batería suma',q("()=>{const P=G.P,o=P.tmBz;P.tmBz={x:1e6,u:{bat:3}};const v=tmbUso(P);P.tmBz=o;return v}")==360)
    q("()=>tmPickOpen(true)"); w(1200); s('b4'); ok('el dial lleva el aro nuevo',q("()=>tmReloj(376,true)===GEN['376d']")); q("()=>tmPickOpen(false)")
    q("()=>{tmToggle(G.P,'zarza')}"); w(6500); q("()=>{G.P.tmBat=.3}"); w(1800); r=q("()=>{const m=document.querySelector('[data-tm-main]');return [m.classList.contains('sinbat'),getComputedStyle(m.firstElementChild).filter,m.dataset.seg,tmActive(G.P)]}"); ok('agotado: sigue verde y cuenta los segundos',r[0] and r[1]=='none' and int(r[2] or 0)>0 and not r[3],r); s('b5')
    q("()=>telAbre('')"); w(400); s('b6'); ok('la app está y todas caben en el teléfono',q("()=>{const C=document.querySelector('.tl-cas'),r=document.querySelector('.tl-pan').getBoundingClientRect();return !!C.querySelector('[data-ap=brazalete]')&&[...C.children].every(e=>{const q=e.getBoundingClientRect();return q.top>=r.top-1&&q.bottom<=r.bottom+1})}"))
    q("()=>document.querySelector('[data-ap=brazalete]').click()"); w(300); s('b7'); pg.click('.ge [data-g="0"]'); w(900); ok('se equipa el antiguo y la batería sigue en 5 minutos',not q(B) and q("()=>tmbUso(G.P)===300&&!G.P.app.tmGz")); ok('no vuelve a evolucionar',not q("()=>!!document.querySelector('.gen-ev')"))
    q("()=>saveGame(true)"); ok('se guarda',q("()=>SAVEKEYS.includes('bzg')")); pg.click('.ge [data-g="1"]'); w(900); ok('y se vuelve al nuevo',q(B)); q("()=>telAbre(null)")
    q("()=>{G.P.cls='guerrero'}"); ok('solo es del Transmutador',not q("()=>genOn(G.P)")); ok('sin errores',not er,er[:4]); b.close()
print('RESULTADO:','todo bien' if not mal else mal); sys.exit(bool(mal))
