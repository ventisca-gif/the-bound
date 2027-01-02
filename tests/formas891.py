"""8.91 (APK): Simiaraña y Cromalux, sus técnicas y sus pasivas. python3 tests/formas891.py file://$PWD/dist/test.html [carpeta de capturas]"""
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
    q("()=>{const M=MAPW_LIST.find(q=>q.id==='bellwood').mk(),c=h6Libre(M,92,222);setMap(M,c[0]*16+8,c[1]*16+8,'down')}"); w(1500)
    P0=q("()=>[G.P.x,G.P.y]"); PONE="k=>{FU.calla=1;tmApply(G.P,true,k);FU.calla=0}"
    q("()=>{window.PON=(n=3)=>{for(const m of G.ents)if(m.type==='mob')m.remove=true;const P=G.P;P.cds={};P.tmBat=100;P.atkCd=P.busy=0;P.hp=P.S.maxhp;P.mp=P.S.maxmp;P.dir='right';P.shield=0;return window.MM=[[56,0],[92,-26],[92,26]].slice(0,n).map(([x,y])=>{const m=spawnMob('bw_dron',100,P.x+x,P.y+y,0);m.stun=99;m.maxhp=m.hp=1e10;m.home={x:m.x,y:m.y};return m})};window.DA=()=>MM.map(m=>1e10-m.hp);setInterval(()=>{G.P.tmBat=100;if(window.MM){for(const m of MM){m.stun=99;m.flash=0}for(const m of G.ents)if(m.type==='mob'&&!MM.includes(m))m.remove=true}},60)}")
    def tec(k,L):
        q(PONE,k); w(2300); s(k[0]+'_idle')
        for i,(n,t,mas,mn) in enumerate(L):
            q("([i,x,y])=>{G.P.x=x;G.P.y=y;PON(3);if(window.CMX)CMX.n=0;tmAttack(G.P,i)}",[i,*P0]); z=0
            for j,d in enumerate(t): w(d-z); z=d; s(f'{k[0]}{i+1}_{j}')
            w(mas); r=q("DA"); ok(f'{k}: {n} hace daño',sum(x>0 for x in r)>=mn,r)
    tec('simiarana',[('zarpas',[300],900,1),('red',[480,900],700,2),('balanceo',[350,640],900,1),('capullo',[520,1150,1750],600,1),('tela',[700,1500],3800,2),('danza',[600,1200,1800],900,3)])
    r=q("([x,y])=>{const P=G.P;P.x=x;P.y=y;PON(1);SMN.ojo=0;P.ifr=0;const h=P.hp=P.S.maxhp,m=MM[0];hurtPlayer(500,m);return new Promise(k=>setTimeout(()=>{const a=[P.hp===h,Math.abs(P.x-x)>12,1e10-m.hp>0,smnOjoCd()>0];P.ifr=0;hurtPlayer(500,m);a.push(P.hp<h);P.ifr=1e9;k(a)},700))}",P0); ok('Cuatro ojos: esquiva, salta, pega y se recarga',all(r),r); q("()=>G.P.hp=G.P.S.maxhp")
    tec('cromalux',[('puños',[190,500],700,1),('rayo',[480,800],800,2),('absorbe',[500,1200],3400,1),('estallido',[480,620],700,3),('cristales',[520,750],900,3),('gris',[700,1250,1700],1200,2)]); ok('Mundo gris deja los siete colores',q("()=>CMX.n")==7)
    D="n=>{PON(1);CMX.n=n;CMX.t=G.t+1;tmAttack(G.P,1);return new Promise(k=>setTimeout(()=>k([DA()[0],CMX.n]),1900))}"; q("([x,y])=>{G.P.x=x;G.P.y=y}",P0); a=q(D,0); w(300); c=q(D,7); ok('con los siete el rayo pega el doble y se gastan',1.55<c[0]/a[0]<2.6 and c[1]<5,[a,c])
    r=q("()=>{const P=G.P;for(const m of G.ents)if(m.type==='mob')m.remove=true;window.MM=null;CMX.n=0;CMX.abs=G.t+3;P.hp=P.S.maxhp*.5;const h=P.hp,e=spawnProj('m',P.x+40,P.y,3.14,{art:'arrow',dmg:10,spd:60,life:2});return new Promise(k=>setTimeout(()=>k([!!e.remove,P.hp>h,CMX.n]),500))}"); ok('Absorber traga el disparo, cura y enciende un color',r[0] and r[1] and r[2]>=1,r)
    for d in ['down','up','left']: q("d=>{const P=G.P;P.dir=d;P.cds={};P.busy=0;CMX.n=5;tmAttack(P,1)}",d); w(700); s('c_'+d); w(700)
    for k in ['simiarana','cromalux']:
        q("k=>{const r={type:'remote',x:G.P.x+60,y:G.P.y,dir:'left',map:G.map.id,app:{tmForm:k}};for(const a of TMJ[k].keys)TMJ[k].lejos(r,a,.3,(d,f)=>setTimeout(f,d*1000))}",k); w(1500)
    ok('los demás ven sus técnicas sin errores',not er,er[:4])
    for k in ['simiarana','cromalux']:
        q("()=>tmPickOpen(true)"); w(900); q("k=>document.querySelector(`[data-core-form=${k}]`).click()",k); w(900); s('z_'+k); q("()=>tmPickOpen(false)"); q("k=>{telAbre('omni');opIr(k,1)}",k); w(700); s('o_'+k); ok(k+': la Omnipedia la explica',q("()=>document.querySelectorAll('.op-te li').length")>=6); q("()=>telAbre(null)")
        q("k=>{G.P.bzg={v:1,a:1};FU.calla=1;tmApply(G.P,false);FU.calla=0;tmToggle(G.P,k)}",k); ok(k+': pide el Génesis',q("k=>!tmActive(G.P)||tmFormId(G.P)!==k",k)); q("()=>G.P.bzg={v:1}")
    ok('sin errores',not er,er[:4]); b.close()
print('RESULTADO:','todo bien' if not mal else mal); sys.exit(bool(mal))
