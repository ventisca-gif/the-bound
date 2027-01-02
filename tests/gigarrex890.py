"""8.90 (APK): Gigarrex, sus tamaños y sus técnicas. python3 tests/gigarrex890.py file://$PWD/dist/test.html [carpeta de capturas]"""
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
    q("()=>{FU.calla=1;tmApply(G.P,true,'gigarrex');FU.calla=0;window.TA=()=>[GG9.nv,G.P.hgt,GG9_H.indexOf(G.P.atlas.h)]}"); w(2500); r=q("TA"); ok('normal: más alto que Coloso',r[0]==0 and r[2]==0 and r[1]>q("TMJ.coloso.hgt"),r); s('n0'); ok('se le ve la cabeza',q("()=>G.P.y-G.cam.y-G.P.hgt>6"),q("()=>[G.P.y,G.cam.y,VH]"))
    q("()=>{window.PON=(n=3)=>{for(const m of G.ents)if(m.type==='mob')m.remove=true;const P=G.P;P.cds={};P.tmBat=100;P.atkCd=P.busy=0;P.hp=P.S.maxhp;P.mp=P.S.maxmp;P.dir='right';P.shield=0;return window.MM=[[78,0],[112,-26],[112,26]].slice(0,n).map(([x,y])=>{const m=spawnMob('bw_dron',100,P.x+x,P.y+y,0);m.stun=99;m.maxhp=m.hp=1e10;m.home={x:m.x,y:m.y};return m})};window.DA=()=>MM.map(m=>1e10-m.hp);window.X0=[G.P.x,G.P.y];setInterval(()=>{G.P.tmBat=100;if(!window.LIBRE)for(const m of G.ents)if(m.type==='mob'&&!(window.MM||[]).includes(m))m.remove=true;if(window.MM)for(const m of MM){m.stun=99;m.flash=0}},60)}")
    # crecer por golpes: uno por golpe, hasta cuatro, y sigue animando sin perder la pose
    hp="()=>{const P=G.P;P.ifr=0;P.shield=0;P.hp=P.S.maxhp;const m=MM[0];const a=m.hp;hurtPlayer(P.S.maxhp*.1,m);P.ifr=1e9;return a-m.hp}"
    q("()=>PON(1)"); r=[]; d=[]
    for i in range(5): d.append(q(hp)); w(750); r.append(q("TA"))
    ok('cada golpe lo hace crecer, hasta 4',[x[0] for x in r]==[1,2,3,4,4],r); ok('con sus tres cuerpos',r[0][2]==1 and r[4][2]==2 and r[4][1]>r[0][1],r); ok('las púas devuelven daño',d[1]>0,d); s('n4')
    r=q("()=>{GG9.ult=G.t-20;GG9.hasta=0;return new Promise(k=>setTimeout(()=>k(GG9.nv),300))}"); ok('encoge si nadie le pega',r==3,r)
    q("()=>{GG9.nv=0}"); w(400)
    T=['punos','crecer','tanque','terremoto','palmada','puas','caida']
    for i,n in enumerate(T):
        q("i=>{const P=G.P;[P.x,P.y]=X0;PON(3);tmAttack(P,i)}",i); w([460,700,620,620,480,760,480][i]); s('t%d'%i)
        if i==2: w(330); s('t2b'); w(260); s('t2c')
        if i==6: w(640); s('t6b')
        w(1500); r=q("DA"); ok(f'{n} hace daño',sum(x>0 for x in r)>=(1 if i<2 else 2),r)
        if i==1: ok('Crecer llega al máximo y da escudo',q("GG9.nv")==4 and q("G.P.shield>0"))
    r=q("()=>{const P=G.P;[P.x,P.y]=X0;PON(1);MM[0].x=P.x+150;const a=P.x;tmAttack(P,6);return a}"); w(700); ok('en el salto sube de verdad',q("()=>ggAlto(G.P)>60"),q("()=>ggAlto(G.P)")); w(1100); ok('y cae junto al enemigo',q("a=>G.P.x-a>60&&!G.P._ggZ",r))
    r=q("()=>{const o={};GG9.nv=4;extraPresence(o);const r={tmf:'gigarrex',map:G.map.id,type:'remote',app:{tmForm:'gigarrex'}};extraRecv(r,JSON.parse(JSON.stringify(o)));return [r._gg,GG9_H.indexOf(tmsDe(r,'gigarrex'))]}"); ok('los demás ven su tamaño',r==[4,2],r)
    q("()=>{FU.calla=1;tmApply(G.P,true,'zarza');FU.calla=0}"); w(400); ok('al cambiar de forma vuelve a cero',q("()=>GG9.nv===0")); q("()=>{for(const m of G.ents)if(m.type==='mob')m.remove=true;window.MM=null;FU.calla=1;tmApply(G.P,true,'gigarrex');FU.calla=0}"); w(900)
    r=q("()=>[...document.querySelectorAll('#tmControls [data-tmt]')].filter(e=>e.offsetParent).map(e=>{const r=e.getBoundingClientRect();return [r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight]}).flat()"); ok('caben sus siete botones',len(r)==7 and all(r),r)
    q("()=>tmPickOpen(true)"); w(900); q("()=>document.querySelector('[data-core-form=gigarrex]').click()"); w(900); s('z0'); q("()=>tmPickOpen(false)"); q("()=>{telAbre('omni');opIr('gigarrex',1)}"); w(700); s('o0'); ok('Omnipedia la explica',q("()=>document.querySelectorAll('.op-te li').length")>=7); q("()=>telAbre(null)")
    q("()=>{G.P.bzg={v:1,a:1};FU.calla=1;tmApply(G.P,false);FU.calla=0;tmToggle(G.P,'gigarrex')}"); ok('pide el Génesis',q("()=>!tmActive(G.P)||tmFormId(G.P)!=='gigarrex'")); ok('sin errores',not er,er[:4]); b.close()
print('RESULTADO:','todo bien' if not mal else mal); sys.exit(bool(mal))
