"""8.88 (APK): Coro, sus copias y sus técnicas. python3 tests/coro888.py file://$PWD/dist/test.html [carpeta de capturas]"""
import sys; from playwright.sync_api import sync_playwright
U=sys.argv[1]; O=sys.argv[2] if len(sys.argv)>2 else ''; mal=[]
def ok(n,v,d=''):
    print(('ok  ' if v else 'MAL ')+n,d if not v else '',flush=True); v or mal.append(n)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg=b.new_page(viewport={'width':915,'height':412},device_scale_factor=2 if O else 1); er=[]
    pg.on('pageerror',lambda e:er.append(str(e)[:200])); pg.on('console',lambda m:er.append(m.text[:300]) if m.type=='error' and 'net::' not in m.text and 'load resource' not in m.text else None)
    w=pg.wait_for_timeout; q=pg.evaluate; s=lambda n: O and pg.screenshot(path=f'{O}/{n}.png')
    pg.goto(U); w(2300); pg.click('#tNew'); w(300); pg.locator('[data-c="transmutador"]').click(); pg.fill('#ccName','Ana'); pg.click('#ccGo'); w(1300)
    q("()=>{closeModal();BOT97.cap=0;bot97Tick=()=>{};AL.sig=1e9;const P=G.P;P.tmIni=0;P.lv=700;P.bzg={v:1};P.tmAdn=Object.fromEntries(Object.keys(TM_ADN).filter(k=>k!=='cataclismo').map(k=>[k,1]));calcStats(P);P.hp=P.S.maxhp;P.mp=P.S.maxmp;P.ifr=1e9;G.time=720;if(P.tmBz)P.tmBz.loco=0;FU.calla=0}"); w(1200)
    q("()=>{FU.calla=1;tmApply(G.P,true,'coro');FU.calla=0;window.NC=()=>cr8Vivas().length}"); w(2200); ok('sale con una copia',q("NC")==1,q("NC"))
    q("()=>{window.PON=(n=3)=>{for(const m of G.ents)if(m.type==='mob')m.remove=true;const P=G.P;P.cds={};P.tmBat=100;P.atkCd=P.busy=0;P.hp=P.S.maxhp;P.mp=P.S.maxmp;P.dir='right';P.shield=0;return window.MM=[[62,0],[92,-26],[92,26]].slice(0,n).map(([x,y])=>{const m=spawnMob('bw_dron',100,P.x+x,P.y+y,0);m.stun=99;m.maxhp=m.hp=1e10;m.home={x:m.x,y:m.y};return m})};window.DA=()=>MM.map(m=>1e10-m.hp);setInterval(()=>{G.P.tmBat=100;if(window.MM)for(const m of MM){m.stun=99;m.flash=0}},60)}")
    for i,n in enumerate(['grito','multiplica','coro','muro','cambio','resonancia']):
        q("i=>{PON(3);tmAttack(G.P,i)}",i); w([430,620,800,1200,420,1000][i]); s('t%d'%i); w(1100); r=q("DA"); ok(f'{n} hace daño',sum(x>0 for x in r)>=(1 if i in (1,3) else 2),r)
        if i==1: ok('Multiplicarse deja tres',q("NC")==3)
    r=q("()=>{const P=G.P;PON(1);const e=cr8Vivas();e.forEach((c,i)=>{c.x=P.x+90+i*12;c.y=P.y});const a=[P.x,P.y];tmAttack(P,4);return a}"); w(600); ok('Cambio de voz te mueve y no pierdes copias',q("a=>Math.hypot(G.P.x-a[0],G.P.y-a[1])>50&&NC()===3",r))
    # duran: 12 s rodeado de enemigos sueltos que pegan
    q("()=>{for(const m of G.ents)if(m.type==='mob')m.remove=true;window.MM=null;const P=G.P;P.ifr=0;window.IV=setInterval(()=>{P.hp=P.S.maxhp},50);for(const a of [0,1,2,3]){const m=spawnMob('bw_dron',300,P.x+Math.cos(a*1.57)*40,P.y+Math.sin(a*1.57)*30,0);m.maxhp=m.hp=1e10}}"); w(12000); ok('las copias siguen tras 12 s de pelea',q("NC")==3,q("NC")); s('d0')
    q("()=>{clearInterval(IV);cr8Quita(cr8Vivas()[0])}"); ok('si cae una quedan dos',q("NC")==2); w(8800); ok('y vuelve sola',q("NC")==3,q("NC"))
    r=q("()=>{CR8.sig=0;CR8.muro=G.t+3;const P=G.P;const e=spawnProj('m',P.x+40,P.y,3.14,{art:'arrow',dmg:10,spd:60,life:2});return new Promise(k=>setTimeout(()=>k(!!e.remove),500))}"); ok('el Muro para los disparos',r)
    r=q("()=>{const P=G.P;for(const m of G.ents)if(m.type==='mob')m.remove=true;CR8.salva=0;P.hp=0;playerDie();return [P.dead,P.hp>0,NC(),cr8Falta()]}"); ok('pasa a una copia en vez de morir',r[0] is not True and r[1] and r[2]==2 and r[3]>80,r)
    r=q("()=>{const P=G.P;P.ifr=0;const C=P.S.maxhp;const a=emgFalta(P);bzPon(P).emg=Date.now()+5e5;playerDie();const d=P.dead;P.dead=false;P.hp=C;setAnim(P,'idle');bzPon(P).emg=0;return d}"); ok('sin recarga sí se puede morir',r is True,r); w(1600); q("()=>{closeModal();const P=G.P;P.dead=false;P.hp=P.S.maxhp;P.ifr=1e9}")
    q("()=>{FU.calla=1;tmApply(G.P,true,'zarza');FU.calla=0}"); w(300); ok('al cambiar de forma se van',q("()=>NC()===0&&!G.ents.some(e=>e.type==='corocop'&&!e.remove)")); q("()=>{FU.calla=1;tmApply(G.P,true,'coro');FU.calla=0}"); w(2400); ok('y al volver son tres otra vez',q("NC")==3,q("NC"))
    r=q("""()=>{const o={};extraPresence(o);const r={tmf:'coro',map:G.map.id,L:0,x:G.P.x+40,y:G.P.y,dir:'down'};if(!o.ck&&!o.cr8)return 0;extraRecv(r,JSON.parse(JSON.stringify(o)));const n=r._cr8.length;r.tmf='zarza';extraRecv(r,{});return [n,r._cr8.length]}"""); ok('los demás ven las copias',r==[3,0],r)
    q("()=>tmPickOpen(true)"); w(900); q("()=>document.querySelector('[data-core-form=coro]').click()"); w(900); s('z0'); q("()=>tmPickOpen(false)"); q("()=>{telAbre('omni');opIr('coro',1)}"); w(700); s('o0'); ok('Omnipedia la explica',q("()=>document.querySelectorAll('.op-te li').length")>=6); q("()=>telAbre(null)")
    q("()=>{G.P.bzg={v:1,a:1};FU.calla=1;tmApply(G.P,false);FU.calla=0;tmToggle(G.P,'coro')}"); ok('pide el Génesis',q("()=>!tmActive(G.P)||tmFormId(G.P)!=='coro'")); ok('sin errores',not er,er[:4]); b.close()
print('RESULTADO:','todo bien' if not mal else mal); sys.exit(bool(mal))
