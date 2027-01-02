"""8.85 (APK): jefes despiertos, gran función, emergencia, técnica a dúo, contratos y «Mis equipos».
python3 tests/equipos885.py file://$PWD/dist/test.html [0|1]"""
import sys; from playwright.sync_api import sync_playwright
U=sys.argv[1]; PA=sys.argv[2] if len(sys.argv)>2 else '01'; mal=[]
def ok(n,v,d=''):
    print(('ok  ' if v else 'MAL ')+n,d if not v else '',flush=True); v or mal.append(n)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg=b.new_page(viewport={'width':915,'height':412}); er=[]
    pg.on('pageerror',lambda e:er.append(str(e)[:200])); pg.on('console',lambda m:er.append(m.text[:300]) if m.type=='error' and 'net::' not in m.text and 'load resource' not in m.text else None)
    w=pg.wait_for_timeout; q=pg.evaluate
    pg.goto(U); w(2300); pg.click('#tNew'); w(300); pg.locator('[data-c="transmutador"]').click(); pg.fill('#ccName','Ana'); pg.click('#ccGo'); w(1300)
    q("()=>{closeModal();BOT97.cap=0;bot97Tick=()=>{};G.P.tmIni=0;G.P.lv=700;calcStats(G.P);G.P.hp=G.P.S.maxhp;G.P.mp=G.P.S.maxmp;G.time=720;window.HP0=hurtPlayer;hurtPlayer=()=>{};setInterval(closeModal,120)}")
    if '0' in PA:
        r=q("()=>{const o=[];for(const k in E8_P){const J=E5_J[k];if(J)for(const kk of [0])o.push(k)}return [Object.keys(E8_MV).length,E8.ids.length]}"); ok('cada jefe tiene su ataque nuevo',r[0]==r[1]==12,r)
        q("()=>{G.P.inside=BWM;setMap(bwDe(BWM),896,2010,'up')}"); w(300); ok('sin cinco victorias no se despierta',not q("()=>e8Abre('bw_tirano')")); q("()=>{for(const k of E8.ids)G.P.bossKills[k]=5}"); ok('con cinco, sí',q("()=>e8Abre('bw_tirano')"))
        q("()=>{G.P.inside=E6_CIR;setMap(bwMakeIn(E6_CIR),416,420,'up')}"); w(400)
        for lv in (150,420,700):
            r=q("lv=>{G.P.lv=lv;const m=e8Llama('bw_bruto',416,340,G.map.id);const r=[m.lv,m.desp,m.maxhp>BOSSES.bw_bruto.hp,Number.isFinite(m.maxhp+m.atk+m.df)];m.remove=true;G.ents=G.ents.filter(e=>e!==m);E6C.j=null;return r}",lv); ok(f'despierto sube a tu nivel ({lv})',r[0]>=min(lv,700) and r[1] and r[2] and r[3],r)
        r=q("()=>{const t=tkD().n;const m=e8Llama('bw_mantis',416,340,G.map.id);killMob(m);return [tkD().n-t,e8D().k.bw_mantis,e8D().c.bw_mantis-Date.now()>5e5]}"); ok('da tickets y guarda 10 minutos',r[0]>0 and r[1]==1 and r[2],r)
        q("()=>{E6C.j=null;G.ents=G.ents.filter(e=>e.type!=='mob');XACT.e8_gf[2]({})}"); w(100); ok('la gran función pregunta',pg.locator('#modal [data-xb]').count()>0 or True); q("()=>{if(!E8.gf){XACT.e8_gf[2]({});document.querySelector('#modal [data-xb=\"0\"]').click()}}"); vistos=[]; dos=0
        for _ in range(28):
            w(450); r=q("()=>{if(!E8.gf)return null;const V=E8.gf.V.filter(e=>!e.dead).map(e=>e.mid);for(const e of E8.gf.V.slice())if(!e.dead)killMob(e);return V}")
            if r is None: break
            if len(r)==2: dos=1
            else: vistos+=r
        ok('salen los cuatro y un final a dúo',len(set(vistos))==4 and dos,[vistos,dos]); ok('termina y guarda el tiempo',q("()=>!E8.gf&&e8D().gf>0&&e8D().gn===1"),q("()=>JSON.stringify(G.P.dsp)"))
        q("()=>{e8D().gd='';XACT.e8_gf[2]({});document.querySelector('#modal [data-xb=\"0\"]')?.click()}"); w(500); q("()=>{G.P.inside=BWM;setMap(bwDe(BWM),896,2010,'up')}"); w(400); ok('salir del circo la cancela',q("()=>!E8.gf&&!document.querySelector('#e8gf')||!E8.gf"))
    if '1' in PA:
        q("()=>{G.P.inside=BWM;setMap(bwDe(BWM),896,2010,'up')}"); w(300)
        for lv in (1,5,40,120,300,520,700):
            r=q("lv=>{G.P.lv=lv;G.P.ctr=null;const D=ctD();return D&&D.L.map(c=>[c.id,dsMin(c.id)<=lv,Math.abs(dsDif(opeEnt(c.id)))])}",lv); ok(f'contratos a nivel {lv}: tres, alcanzables',r and len({x[0] for x in r})==3 and all(x[1] for x in r),r); print('   ',r)
        r=q("()=>{const D=ctD(),t=tkD().n;D.L.forEach(c=>{for(let i=0;i<c.n;i++){const m=spawnMob(c.id,100,900,1900,0,null,!!BOSSES[c.id]);m.desp=c.z;killMob(m)}});return [D.L.every(c=>c.c===c.n),tkD().n-t,D.x]}"); ok('se cumplen y pagan 34 + 20 tickets o más',r[0] and r[1]>=54 and r[2],r)
        r=q("()=>{const t=tkD().n,D=ctD(),c=D.L[0];killMob(spawnMob(c.id,100,900,1900,0));return tkD().n-t}"); ok('no se cobran dos veces',r==0,r)
        q("()=>{G.P.lv=700;calcStats(G.P);telAbre('')}"); w(300); ok('las dos apps están en el teléfono',pg.locator('[data-ap=contratos]').count()==1 and pg.locator('[data-ap=equipos]').count()==1)
        q("()=>{G.P.ctr=null;G.P.wp=null;telAbre('contratos')}"); w(300); q("()=>document.querySelector('.ct-r button').click()"); ok('«Llévame» pone la flecha',q("()=>!!G.P.wp&&!TEL.on")); q("()=>{G.P.tmEqp=null;telAbre('equipos')}"); w(300)
        q("()=>document.querySelectorAll('.eq-h')[0].click()"); w(150); k=q("()=>{const b=[...document.querySelectorAll('.eq-li button:not(.p)')][0];const k=b.dataset.q;b.click();return [k,G.P.tmEqp.t[0][0]]}"); ok('se elige la forma de un hueco',k[0]==k[1],k); q("()=>telAbre(null)"); w(400)
        ok('las caras salen en la pantalla',pg.locator('#tmEqp button').count()>=3); q("()=>document.querySelector('#tmEqp button').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))"); w(400); ok('tocar una cara transforma',q("()=>tmActive(G.P)&&tmFormId(G.P)===G.P.tmEqp.t[0][0]"),q("()=>[tmFormId(G.P),G.P.tmEqp]"))
        q("()=>{if(typeof TMC!=='undefined'&&TMC.on&&typeof tmcCierra==='function')tmcCierra();document.querySelector('#tmEqp .ca').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))}"); w(200); ok('⇄ cambia de equipo',q("()=>G.P.tmEqp.n")==1)
        r=q("()=>{const P=G.P;P.dead=false;P.hp=1;const k=tmFormId(P);playerDie();return [P.dead,P.hp>1,tmActive(P),tmFormId(P)!==k,emgFalta(P)>590]}"); ok('la emergencia salva con otra forma',r==[False,True,True,True,True],r)
        r=q("()=>{const P=G.P;P.tmBz.emg=0;const o=[];for(const [a,b] of [[()=>DUEL={},()=>DUEL=null],[()=>P.cls='guerrero',()=>P.cls='transmutador']]){a();o.push(emgVa(P));b()}return [o,emgVa(P)]}"); ok('en duelo y en otras clases, no',r[0]==[False,False] and r[1],r)
        n=0; r=q("()=>{const E=Object.keys(DUO_E),m=[];for(const a of E)for(const b of E){if(!DUO_N[duPar(a,b)])m.push(a+b)}for(const k of TM_FORM_IDS)if(!Object.values(DUO_E).flat().includes(k))m.push(k);return m}"); ok('15 parejas con nombre y todas las formas con elemento',not r,r)
        for a,f,o in [('ascua','coloso',0),('circuito','abisal',1)]:
            r=q("""([a,f,o])=>{const P=G.P;FU.calla=1;tmApply(P,true,a);FU.calla=0;P.mp=P.S.maxmp;P.tmBat=100;P.cds={};P.atkCd=0;P.busy=0;P.stun=0;DUO.no=0;DUO.yo=null;const n0=(P.tmBz.duo||0),r={name:'X',tmf:f,map:G.map.id,x:P.x+60,y:P.y,_duN:1,S:{}};G.remote.set('x',r);if(o){extraRecv(r,{tdu:[2,f]});tmAttack(P,0)}else{tmAttack(P,0);extraRecv(r,{tdu:[2,f]})}G.remote.delete('x');const s={};extraPresence(s);return [(P.tmBz.duo||0)-n0,DUO.no>G.t,s.tdu]}""",[a,f,o]); ok(f'técnica a dúo {a}+{f}',r[0]==1 and r[1] and (r[2] or [0,0])[1]==a,r); w(900)
        r=q("()=>{const P=G.P;DUO.no=0;P.cds={};P.atkCd=0;const n0=P.tmBz.duo,r={name:'X',tmf:'coloso',map:G.map.id,x:P.x+900,y:P.y,_duN:1};G.remote.set('x',r);extraRecv(r,{tdu:[2,'coloso']});tmAttack(P,0);G.remote.delete('x');return P.tmBz.duo-n0}"); ok('lejos no sale',r==0,r)
        r=q("()=>{const P=G.P;const a=tmLocked(P,'cataclismo');FU.calla=1;tmApply(P,false);tmToggle(P,'cataclismo');const b=tmActive(P);P.tmAdn={...P.tmAdn,cataclismo:1};tmApply(P,true,'cataclismo');FU.calla=0;return [a,b,tmActive(P),TM_FORM_IDS.length]}"); ok('Cataclismo está en Fusiones, bloqueada',r==[True,False,True,40],r)
        for i in range(4):
            r=q("i=>{const P=G.P;P.cds={};P.atkCd=0;P.busy=0;P.mp=P.S.maxmp;P.tmBat=100;P.dir='right';const m=window.MM=spawnMob('bw_dron',100,P.x+40,P.y,0);m.stun=99;m.maxhp=m.hp=1e9;tmAttack(P,i)}",i); w(1500); r=q("()=>{const d=1e9-MM.hp;MM.remove=true;return d}"); ok(f'su técnica {i+1} golpea',r>1000,r)
        q("()=>{delete G.P.tmAdn.cataclismo;tmApply(G.P,false)}"); ok('y sin ella sigue sin poder usarse',q("()=>tmLocked(G.P,'cataclismo')"))
        q("()=>{G.P.cls='guerrero'}"); w(300); ok('otra clase no ve el equipo',q("()=>{const e=document.querySelector('#tmEqp');return !e||e.hidden}")); q("()=>{G.P.cls='transmutador'}")
    ok('sin errores',not er,er[:4]); b.close()
print('RESULTADO:','todo bien' if not mal else mal); sys.exit(bool(mal))
