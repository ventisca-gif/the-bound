"""8.92 (APK): Boreal y Plasmo: Omninivel 10, técnicas, intangibilidad y pasivas. python3 tests/formas892.py file://$PWD/dist/test.html [carpeta de capturas]"""
import sys; from playwright.sync_api import sync_playwright
U=sys.argv[1]; O=sys.argv[2] if len(sys.argv)>2 else ''; mal=[]
def ok(n,v,d=''):
    print(('ok  ' if v else 'MAL ')+n,d if not v else '',flush=True); v or mal.append(n)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg=b.new_page(viewport={'width':915,'height':412},device_scale_factor=2 if O else 1); er=[]
    pg.on('pageerror',lambda e:er.append(str(e)[:200])); pg.on('console',lambda m:er.append(m.text[:300]) if m.type=='error' and 'net::' not in m.text and 'load resource' not in m.text else None)
    w=pg.wait_for_timeout; q=pg.evaluate; s=lambda n: O and pg.screenshot(path=f'{O}/{n}.png')
    pg.goto(U); w(2300); pg.click('#tNew'); w(300); pg.locator('[data-c="transmutador"]').click(); pg.fill('#ccName','Ana'); pg.click('#ccGo'); w(1300)
    q("()=>{closeModal();BOT97.cap=0;bot97Tick=()=>{};AL.sig=1e9;setInterval(()=>{if(/Bienvenido/.test((document.querySelector('#modal h3')||{}).textContent))closeModal()},50);const P=G.P;P.tmIni=0;P.lv=700;P.bzg={v:1};P.omni={n:10,x:0,v:1};P.tmAdn=Object.fromEntries(Object.keys(TM_ADN).filter(k=>k!=='cataclismo').map(k=>[k,1]));calcStats(P);P.hp=P.S.maxhp;P.mp=P.S.maxmp;P.ifr=1e9;G.time=720;bzPon(P).loco=0;FU.calla=0}"); w(1200)
    q("()=>{const M=MAPW_LIST.find(q=>q.id==='bellwood').mk(),c=h6Libre(M,92,222);setMap(M,c[0]*16+8,c[1]*16+8,'down')}"); w(1500)
    P0=q("()=>[G.P.x,G.P.y]"); PONE="k=>{FU.calla=1;tmApply(G.P,true,k);FU.calla=0}"
    q("()=>{window.PON=(n=3)=>{for(const m of G.ents)if(m.type==='mob')m.remove=true;const P=G.P;P.cds={};P.tmBat=100;P.atkCd=P.busy=0;P.hp=P.S.maxhp;P.mp=P.S.maxmp;P.dir='right';P.shield=0;return window.MM=[[56,0],[92,-26],[92,26]].slice(0,n).map(([x,y])=>{const m=spawnMob('bw_dron',100,P.x+x,P.y+y,0);m.stun=99;m.maxhp=m.hp=1e10;m.home={x:m.x,y:m.y};return m})};window.DA=()=>MM.map(m=>1e10-m.hp);setInterval(()=>{G.P.tmBat=100;if(window.MM){for(const m of MM){m.stun=99;m.flash=0}for(const m of G.ents)if(m.type==='mob'&&!MM.includes(m))m.remove=true}},60)}")
    def tec(k,L):
        q(PONE,k); w(2300); s(k[0]+'_idle')
        for i,(n,t,mas,mn) in enumerate(L):
            q("([i,x,y])=>{G.P.x=x;G.P.y=y;PON(3);tmAttack(G.P,i)}",[i,*P0]); z=0
            for j,d in enumerate(t): w(d-z); z=d; s(f'{k[0]}{i+1}_{j}')
            w(mas); r=q("DA"); ok(f'{k}: {n} hace daño',sum(x>0 for x in r)>=mn,r)
    G9="()=>{const P=G.P,r=[];for(const n of [0,9,10,11]){P.omni.n=n;r.push(['boreal','plasmo'].map(k=>tmLocked(P,k)))}P.omni.n=9;FU.calla=1;tmApply(P,false);tmToggle(P,'boreal');r.push(tmActive(P)&&tmFormId(P)==='boreal');P.omni.n=10;tmApply(P,false);P.tmFire=false;tmToggle(P,'boreal');r.push(tmActive(P)&&tmFormId(P)==='boreal');FU.calla=0;return r}"
    r=q(G9); ok('se abren justo en el Omninivel 10',r==[[True]*2,[True]*2,[False]*2,[False]*2,False,True],r); ok('avisa al llegar',q("()=>new Promise(k=>{let n=0;const i=setInterval(()=>{if(G.P.omni.f10||++n>80){clearInterval(i);k(!!G.P.omni.f10)}},100)})")); ok('siete técnicas en la pantalla',q("()=>document.querySelectorAll('#tmControls [data-tmt]').length")==7)
    tec('boreal',[('garras',[200,420],700,1),('aliento',[550,850],700,2),('ventisca',[420,620],700,3),('paso',[350,560],700,2),('intangibilidad',[500],200,0),('carámbanos',[700,1100],1000,2),('noche polar',[900,1500,2050],700,3)])
    r=q("([x,y])=>{const P=G.P;P.x=x;P.y=y;PON(1);P.ifr=0;const m=MM[0];m._bor=null;tmAttack(P,4);return new Promise(k=>setTimeout(()=>{P.ifr=0;const h=P.hp,b=P.buffs.find(q=>q.id==='tm_boreal_intang'),d=b&&b.dur;hurtPlayer(500,m);hurtPlayer(500,m);const a=[P.hp===h,d,m.hp];P.x=m.x-6;P.y=m.y;setTimeout(()=>{a.push(!!m._bor&&m._bor.dur-m._bor.t>0.8,m.hp<a[2]);k(a)},500)},500))}",P0); s('int1'); ok('intangible 5 s: nada le da y congela a quien atraviesa',r[0] and r[1]==5 and r[3] and r[4],r)
    w(4700); r=q("()=>{const P=G.P;P.ifr=0;const h=P.hp,x=tmTiene(P,'tm_boreal_intang');hurtPlayer(500,MM[0]);const r=[x,P.hp<h];P.ifr=1e9;return r}"); ok('a los 5 s se acaba y vuelven a darle',r==[False,True],r)
    r=q("([x,y])=>{const P=G.P;P.x=x;P.y=y;PON(1);const m=MM[0];m._bor=null;const o=[];for(let i=0;i<3;i++){BOR.n.get(m)&&(BOR.n.get(m).t-=.2);hitMob(m,10,{});o.push(!!m._bor)}return o}",P0); ok('Frío de polilla: congela al tercer golpe',r==[False,False,True],r)
    tec('plasmo',[('brazos',[220,520],700,1),('chorro',[560,900],900,2),('charco',[500,900],900,2),('platillo',[700,1300,2250],500,1),('burbujas',[900,1900],700,2),('marea',[950,1500,2150],800,2)])
    r=q("([x,y])=>{const P=G.P;P.x=x;P.y=y;PON(1);P.hp=P.S.maxhp*.9;PLS.n=0;const o=[];for(let i=0;i<4;i++){P.ifr=0;const h=P.hp;hurtPlayer(300,MM[0]);o.push(Math.sign(P.hp-h))}P.ifr=1e9;return o}",P0); ok('Cuerpo de baba: el cuarto golpe lo atraviesa y cura',r==[-1,-1,-1,1],r)
    for k,i in [('boreal',1),('plasmo',0)]:
        q(PONE,k); w(1500)
        for d in ['down','up','left']: q("([x,y,d,i])=>{PON(3);const P=G.P;P.x=x;P.y=y;const v=DIRV[d];MM.forEach((m,j)=>{m.x=m.home.x=x+v[0]*70+(v[0]?0:(j-1)*22);m.y=m.home.y=y+v[1]*70+(v[1]?0:(j-1)*16)});P.dir=d;tmAttack(P,i)}",[*P0,d,i]); w(600 if i else 250); s(f'{k[0]}_{d}'); w(900)
    for k in ['boreal','plasmo']:
        q("k=>{const r={type:'remote',x:G.P.x+60,y:G.P.y,dir:'left',map:G.map.id,app:{tmForm:k}};for(const a of TMJ[k].keys)TMJ[k].lejos(r,a,.3,(d,f)=>setTimeout(f,d*1000))}",k); w(1500)
    ok('los demás ven sus técnicas sin errores',not er,er[:4])
    for k in ['boreal','plasmo']:
        q("()=>tmPickOpen(true)"); w(900); q("k=>document.querySelector(`[data-core-form=${k}]`).click()",k); w(900); s('z_'+k); q("()=>tmPickOpen(false)"); q("k=>{telAbre('omni');opIr(k,1)}",k); w(700); s('o_'+k); ok(k+': la Omnipedia la explica',q("()=>document.querySelectorAll('.op-te li').length")>=6); q("()=>telAbre(null)")
        q("k=>{G.P.bzg={v:1,a:1};FU.calla=1;tmApply(G.P,false);FU.calla=0;tmToggle(G.P,k)}",k); ok(k+': pide el Génesis',q("k=>!tmActive(G.P)||tmFormId(G.P)!==k",k)); q("()=>{G.P.bzg={v:1};G.P.tmFire=false}")
    q("()=>{G.P.omni.n=3;tmPickOpen(true)}"); w(900); q("()=>document.querySelector('[data-core-form=boreal]').click()"); w(900); s('z_bloq'); r=q("()=>document.querySelector('.core-confirm').textContent+document.querySelector('.core-pas').textContent"); ok('el dial dice que pide el Omninivel 10','Omninivel 10' in r,r)
    ok('sin errores',not er,er[:4]); b.close()
print('RESULTADO:','todo bien' if not mal else mal); sys.exit(bool(mal))
