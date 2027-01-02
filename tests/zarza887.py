"""8.87 (APK): Zarza y las formas de cada brazalete. python3 tests/zarza887.py file://$PWD/dist/test.html [carpeta de capturas]"""
import sys; from playwright.sync_api import sync_playwright
U=sys.argv[1]; O=sys.argv[2] if len(sys.argv)>2 else ''; mal=[]
def ok(n,v,d=''):
    print(('ok  ' if v else 'MAL ')+n,d if not v else '',flush=True); v or mal.append(n)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg=b.new_page(viewport={'width':915,'height':412},device_scale_factor=2 if O else 1); er=[]
    pg.on('pageerror',lambda e:er.append(str(e)[:200])); pg.on('console',lambda m:er.append(m.text[:300]) if m.type=='error' and 'net::' not in m.text and 'load resource' not in m.text else None)
    w=pg.wait_for_timeout; q=pg.evaluate; s=lambda n: O and pg.screenshot(path=f'{O}/{n}.png')
    pg.goto(U); w(2300); pg.click('#tNew'); w(300); pg.locator('[data-c="transmutador"]').click(); pg.fill('#ccName','Ana'); pg.click('#ccGo'); w(1300)
    q("()=>{closeModal();BOT97.cap=0;bot97Tick=()=>{};AL.sig=1e9;const P=G.P;P.tmIni=0;P.lv=700;P.bzg={v:1};P.omni={n:10,x:0,v:1,f10:1};P.tmAdn=Object.fromEntries(Object.keys(TM_ADN).filter(k=>k!=='cataclismo').map(k=>[k,1]));calcStats(P);P.hp=P.S.maxhp;P.mp=P.S.maxmp;P.ifr=1e9;G.time=720;bzPon(P).loco=0;FU.calla=0}"); w(1200)
    D="()=>[...document.querySelectorAll('#tmPick .core-node')].map(b=>b.dataset.coreForm)"
    q("()=>tmPickOpen(true)"); w(900); r=q(D); ok('con el Génesis, en Formas solo salen las siete del Génesis',r==['zarza','coro','gigarrex','simiarana','cromalux','boreal','plasmo'],r); s('z0'); q("()=>document.querySelector('.core-hoja').click()"); w(500); r=q(D); ok('y todas las fusiones',len(r)==13 and q("L=>L.every(k=>TM_FORMS[k].fus)",r),r); s('z1')
    q("()=>document.querySelector('.core-hoja').click()"); w(300); q("()=>document.querySelector('.core-confirm').click()"); w(500); r=q("()=>tmActive(G.P)&&tmFormId(G.P)"); ok('se transforma desde el dial',r=='zarza',r)
    q("()=>{if(typeof tmcCierra==='function'&&TMC.on)tmcCierra()}"); w(600); q("()=>{tmToggle(G.P,'ascua')}"); ok('Ascua no se deja elegir',q("()=>tmFormId(G.P)")=='zarza'); ok('seis técnicas en la pantalla',q("()=>document.querySelectorAll('#tmControls [data-tmt]').length")==6); w(300)
    q("()=>{window.PON=(n=3)=>{for(const m of G.ents)if(m.type==='mob')m.remove=true;const P=G.P;P.cds={};P.tmBat=100;P.atkCd=P.busy=0;P.hp=P.S.maxhp;P.mp=P.S.maxmp;P.dir='right';P.shield=0;return window.MM=[[62,0],[92,-26],[92,26]].slice(0,n).map(([x,y])=>{const m=spawnMob('bw_dron',100,P.x+x,P.y+y,0);m.stun=99;m.maxhp=m.hp=1e10;m.home={x:m.x,y:m.y};return m})};window.DA=()=>MM.map(m=>1e10-m.hp);setInterval(()=>{if(window.MM)for(const m of MM){m.stun=99;m.flash=0}},60)}")
    for i,n in enumerate(['bola','gas','enredaderas','llamarada','vainas','renacer']):
        q("i=>{PON(i===0?1:3);tmAttack(G.P,i)}",i); w({0:420,1:1500,2:900,3:700,4:900,5:760}[i]); s('t%d'%i); w(900); r=q("DA"); ok(f'{n} hace daño',(r[0]>0) if i in(0,5) else all(x>0 for x in r),r)
    r=q("()=>{PON(3);tmAttack(G.P,1)}"); w(1500); a=q("()=>{const n=ZZ.gas.size,x=DA()[1];G.P.cds={};G.P.busy=G.P.atkCd=0;tmAttack(G.P,0);return [n,x]}"); w(520); s('x0'); w(130); s('x1'); w(900); r=q("()=>[ZZ.gas.size,DA()[1]]"); ok('el fuego revienta el gas',a[0]==1 and r[0]==0 and r[1]>a[1]*3,[a,r])
    r=q("()=>{PON(1);const P=G.P;P.hp=P.S.maxhp*.3;P.poison=5;tmAttack(P,5);return P.S.maxhp}"); w(1000); ok('Renacer cura, da escudo y quita el veneno',q("M=>G.P.hp>M*.45&&G.P.shield>0&&!(G.P.poison>0)",r))
    q("()=>{PON(1);FU.C=0;FU.cd=0;tmToggle(G.P,'volcan')}"); w(900); q("()=>{if(typeof tmcCierra==='function'&&TMC.on)tmcCierra()}"); w(400); ok('se fusiona',q("()=>tmFormId(G.P)")=='volcan'); q("()=>fuAcaba(G.P,1)"); w(300); ok('al acabar la fusión vuelve a Zarza',q("()=>tmActive(G.P)&&tmFormId(G.P)")=='zarza')
    r=q("()=>{const P=G.P,o=[];for(let i=0;i<30;i++){bzPon(P).emg=0;P.dead=false;emgSalta(P);o.push(tmFormId(P))}return [...new Set(o)]}"); ok('la emergencia solo da formas del Génesis',q("L=>L.every(k=>genPuede(G.P,k))",r),r); q("()=>{FU.calla=1;tmApply(G.P,true,'zarza');FU.calla=0}")
    ok('«Mis equipos» no enseña las antiguas',q("()=>document.querySelector('#tmEqp').hidden||[...document.querySelectorAll('#tmEqp [data-q]')].every(b=>genPuede(G.P,b.dataset.q))")); q("()=>telAbre('equipos')"); w(300); q("()=>document.querySelector('.eq-h').click()"); w(300); ok('ni deja elegirlas',q("()=>[...document.querySelectorAll('.eq-li button')].map(b=>b.dataset.q).every(k=>genPuede(G.P,k))"))
    q("()=>{telAbre('omni');opIr('zarza',1)}"); w(700); s('o0'); ok('Omnipedia la explica',q("()=>document.querySelectorAll('.op-te li').length")>=6)
    q("()=>telAbre('brazalete')"); w(300); s('g0'); pg.click('.ge [data-g="0"]'); w(900); ok('al ponerse el antiguo se quita Zarza',not q("()=>tmActive(G.P)")); q("()=>telAbre(null)")
    q("()=>tmPickOpen(true)"); w(900); r=q(D); ok('con el antiguo vuelven las de siempre',len(r)==20 and 'zarza' not in r,r); s('z2'); q("()=>tmPickOpen(false)"); q("()=>{tmToggle(G.P)}"); w(300); ok('y no arranca en Zarza',q("()=>tmActive(G.P)&&tmFormId(G.P)")=='ascua'); q("()=>tmToggle(G.P,'zarza')"); ok('Zarza pide el Génesis',q("()=>tmFormId(G.P)")=='ascua')
    q("()=>{G.P.lv=600;calcStats(G.P)}"); ok('antes del 700 nada cambia',q("()=>!genPuede(G.P,'zarza')&&tmLocked(G.P,'zarza')&&genPuede(G.P,'coloso')")); ok('sin errores',not er,er[:4]); b.close()
print('RESULTADO:','todo bien' if not mal else mal); sys.exit(bool(mal))
