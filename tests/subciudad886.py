"""8.86 (APK): la ciudad de abajo, sus siete tubos, la base secreta, la app «Casa» y cómo llegar.
python3 tests/subciudad886.py file://$PWD/dist/test.html"""
import sys; from playwright.sync_api import sync_playwright
U=sys.argv[1]; mal=[]
def ok(n,v,d=''):
    print(('ok  ' if v else 'MAL ')+n,d if not v else '',flush=True); v or mal.append(n)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg=b.new_page(viewport={'width':915,'height':412}); er=[]
    pg.on('pageerror',lambda e:er.append(str(e)[:200])); pg.on('console',lambda m:er.append(m.text[:300]) if m.type=='error' and 'net::' not in m.text and 'load resource' not in m.text else None)
    w=pg.wait_for_timeout; q=pg.evaluate
    pg.goto(U); w(2300); pg.click('#tNew'); w(300); pg.locator('[data-c="transmutador"]').click(); pg.fill('#ccName','Ana'); pg.click('#ccGo'); w(1300)
    q("()=>{closeModal();BOT97.cap=0;bot97Tick=()=>{};G.P.tmIni=0;G.P.lv=300;calcStats(G.P);G.P.hp=G.P.S.maxhp;G.time=720;G.P.ifr=1e9}")
    # recorrido a pie por casillas libres desde un punto
    q("()=>{window.anda=(M,x,y)=>{const V=new Uint8Array(M.w*M.h),c=[[x>>4,y>>4]];V[(y>>4)*M.w+(x>>4)]=1;const L=(a,b)=>a>=0&&b>=0&&a<M.w&&b<M.h&&!solidAt(M,a*16+8,b*16+8);while(c.length){const [a,b]=c.pop();for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=a+i,Y=b+j;if(L(X,Y)&&!V[Y*M.w+X]){V[Y*M.w+X]=1;c.push([X,Y])}}}return (X,Y)=>!!V[(Y>>4)*M.w+(X>>4)]}}") if q("()=>typeof solidAt==='function'") else q("()=>{window.anda=(M,x,y)=>{const V=new Uint8Array(M.w*M.h),c=[[x>>4,y>>4]];V[(y>>4)*M.w+(x>>4)]=1;while(c.length){const [a,b]=c.pop();for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=a+i,Y=b+j;if(X>=0&&Y>=0&&X<M.w&&Y<M.h&&h6Libre(M,X,Y)&&!V[Y*M.w+X]){V[Y*M.w+X]=1;c.push([X,Y])}}}return (X,Y)=>!!V[(Y>>4)*M.w+(X>>4)]}}")
    r=q("()=>{const M=ucMake(),f=anda(M,768,400),m=[];UC_TU.forEach((t,i)=>{if(!f(...ucLleg(t)))m.push('boca'+i)});if(!f(768,190))m.push('puerta');for(const e of G.ents.filter(e=>e.map===UCM&&/^uc_/.test(e.npc||e.id||''))){const x=e.x,y=e.y,v=[0,12,24,32].some(d=>[-16,0,16].some(k=>f(x+k,y+d)));if(!v)m.push(e.npc||e.id)}return m}"); ok('de la plaza se llega andando a todo',not r,r)
    r=q("()=>{const m=[];for(const t of UC_TU){const M=bwDe(t[0]),s=ucSal(t),f=anda(M,...s),[a,b]=GB_IR[t[0]];let v=0;for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)v|=f(a*16+i*16+8,b*16+j*16+8);if(!v)m.push(t[5])}return m}"); ok('cada tubo de arriba se alcanza a pie',not r,r)
    for i in range(7):
        q("i=>{const t=UC_TU[i],M=bwDe(t[0]),s=ucSal(t);G.P.inside=t[0];setMap(M,...s,'down')}",i); w(250); a=q("()=>{const t=interactTarget();return t&&t.label}"); q("()=>doInteract()"); w(1100); c=q("()=>G.map.id"); z=q("()=>{const t=interactTarget();return t&&t.label}"); q("()=>doInteract()"); w(1100)
        r=q("i=>{const t=UC_TU[i],s=ucSal(t);return [G.map.id===t[0],Math.hypot(G.P.x-s[0],G.P.y-s[1])<20]}",i); ok(f'tubo {i}: baja y vuelve al mismo sitio',c=='bw_abajo' and all(r),[a,c,z,r])
    r=q("()=>{const m=[];for(const de of GB_MAP)for(const a of [UCM,UBM,...GB_MAP]){if(a===de||de!==UCM&&a!==UCM&&a!==UBM||a===UBM&&de===UCM)continue;ucRet(5);const M=bwDe(de);G.P.inside=de;setMap(M,GB_IR[de][0]*16,GB_IR[de][1]*16,'down');const p=storyMapWaypoint({m:a,x:(GB_IR[a]||[48,13])[0],y:(GB_IR[a]||[48,13])[1]}),ok=p&&UC_TU.some(t=>{if(t[0]!==(de===UCM?a:de))return 0;const s=de===UCM?ucLleg(t):ucSal(t);return Math.hypot(s[0]/16-p[0],s[1]/16-p[1])<1.5});if(!ok)m.push([de,a,p])}return m}"); ok('la flecha va por los tubos',not r,r)
    r=q("()=>{const M=ucMake();G.P.inside=UCM;setMap(M,768,400,'up');const a=storyMapWaypoint({m:UBM,x:48,y:13});setMap(G.maps.world,G.maps.world.spawn?G.maps.world.spawn.x:900,900,'up');G.P.inside=null;const b=storyMapWaypoint({m:UCM,x:48,y:24});return [a,b,SA.term.door]}"); ok('a la puerta redonda, y desde el mundo al aeropuerto',r[0] and abs(r[0][0]-48)<2 and abs(r[0][1]-13)<3 and r[1] and r[1][0]==r[2],r)
    r=q("()=>{const M=ucMake();G.P.inside=UCM;setMap(M,768,190,'up');return interactTarget().label}"); q("()=>doInteract()"); w(1500); ok('la puerta abre la base',q("()=>G.map.id")=='bw_base',r)
    r=q("()=>[ubFormas().length,UB_G.v.length,ubJefes().length,UB_G.t.length]"); ok('hay vitrina y hueco para todo',r[0]<=r[1] and r[2]<=r[3],r)
    r=q("()=>{const f=anda(G.map,336,500),m=[];for(const o of UCO[UBM]){let v=0;for(let x=-32;x<=32;x+=8)for(let y=-32;y<=32;y+=8)if(Math.hypot(x,y)<o.r&&f(o.x+x,o.y+y))v=1;if(!v)m.push([o.l(),o.x,o.y])}return m}"); ok('todo lo de la base se puede tocar',not r,r)
    q("()=>{const P=G.P;P.x=336;P.y=296;P.hp=10;P.mp=1}"); w(60); q("()=>UCO[UBM].find(o=>/Descansar/.test(o.l())).f()"); ok('el círculo cura',q("()=>G.P.hp===G.P.S.maxhp&&G.P.mp===G.P.S.maxmp"))
    q("()=>UCO[UBM].find(o=>/nevera/i.test(o.l())).f()"); ok('la nevera, una vez al día',q("()=>!!UCO[UBM].find(o=>/vac/i.test(o.l()))"))
    ok('el baúl se abre',q("()=>{UCO[UBM].find(o=>/ba.l/i.test(o.l())).f();return true}")); w(300); q("()=>closeModal()")
    q("()=>{const P=G.P;P.x=560;P.y=450;window.m0=JSON.stringify(P.tmx||0);window.k0=P.xp;window.dt=setInterval(()=>{const m=UBE.m;if(m)hurtMob?hurtMob(m,500):0},200)}") if q("()=>typeof hurtMob==='function'") else q("()=>{const P=G.P;P.x=560;P.y=450;window.k0=P.xp;window.dt=setInterval(()=>{if(UBE.m)UBE.m.hp-=500},200)}")
    w(11500); r=q("()=>{clearInterval(dt);return [UBE.dps,ucD().d,G.P.xp-k0,!!UBE.m,G.ents.filter(e=>e.mid==='bw_muneco').length]}"); ok('el muñeco mide y guarda la marca, sin dar experiencia',1500<r[0]<3500 and len(r[1])==1 and r[2]==0 and r[4]==1,r)
    q("()=>{G.P.target=UBE.m;killMob(UBE.m)}"); w(200); ok('el muñeco no muere',q("()=>!!UBE.m&&!UBE.m.dying&&UBE.m.hp>1e12"))
    q("()=>exitInterior()"); w(1300); ok('al salir vuelves a la ciudad',q("()=>G.map.id==='bw_abajo'&&!G.ents.some(e=>e.mid==='bw_muneco')"),q("()=>G.map.id"))
    q("()=>telAbre('')"); w(300); ok('la app está en el teléfono',pg.locator('[data-ap=casa886]').count()==1); pg.click('[data-ap=casa886]'); w(400); ok('siete tubos en la app',pg.locator('.uc-tu').count()==7); q("()=>{G.P.wp=null;G.P.x=300;G.P.y=520}"); pg.locator('.uc-ir').click(); ok('«Llévame» pone la flecha',q("()=>!TEL.on&&G.P.wp&&G.P.wp.m===UCM"))
    for k in ('#abajo','#base'):
        q("k=>{telAbre('omni');opIr(k,1)}",k); w(300); ok('Omnipedia '+k,q("()=>!!document.querySelector('.op-ar .uc-mi')&&!!document.querySelector('.op-ar [data-uc]')")); q("()=>telAbre(null)")
    q("()=>scnAbre('guia')"); w(400); q("()=>[...document.querySelectorAll('.scn-li button')].find(b=>/base secreta/.test(b.textContent)).click()"); w(200); ok('el escáner dice cómo llegar',pg.locator('.scn .uc-mi').count()==1); q("()=>tmPickOpen(false)")
    r=q("()=>{const P=G.P;P.cls='guerrero';const M=ucMake();P.inside=UCM;setMap(M,768,190,'up');doInteract();return [G.map.id,document.body.textContent.includes('Brazalete de Núcleos')]}"); w(1200); ok('otra clase no entra en la base',q("()=>G.map.id")=='bw_abajo',r)
    ok('todos los vendedores venden algo',q("()=>Object.keys(UC_V).every(k=>PE_SELL[k].every(i=>ITEMS[i]&&comiCanvas(ITEMS[i].icon[1])))"))
    ok('sin errores',not er,er[:4]); b.close()
print('RESULTADO:','todo bien' if not mal else mal); sys.exit(bool(mal))
