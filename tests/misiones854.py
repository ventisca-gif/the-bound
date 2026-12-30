"""8.54 (solo APK): juega enteras la gran pirámide y el castillo de la tormenta y comprueba premios, formas y errores.
python3 tests/misiones854.py file://$PWD/dist/test.html [pir|cas] [carpeta de capturas]"""
import sys
from playwright.sync_api import sync_playwright
URL = sys.argv[1]; CUAL = sys.argv[2] if len(sys.argv) > 2 else 'todo'; SAL = sys.argv[3] if len(sys.argv) > 3 else None
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(viewport={'width': 915, 'height': 412}, device_scale_factor=2 if SAL else 1); er = []; mal = []
    pg.on('pageerror', lambda e: er.append(str(e)[:300])); pg.on('console', lambda m: er.append(m.text[:300]) if m.type == 'error' and 'load resource' not in m.text else None)
    pg.goto(URL); pg.wait_for_timeout(2500); pg.click('#tNew'); pg.fill('#ccName', 'Ana'); pg.click('#ccGo'); pg.wait_for_timeout(1000)
    pg.evaluate("""()=>{closeModal();const P=G.P;P.cls='transmutador';P.lv=430;P.tmIni=2;calcStats(P);P.hp=P.S.maxhp;P.ifr=1e9;SETTINGS.autoQ=false;refreshLook();
      window.forma=k=>{const P=G.P;if(tmActive(P))tmApply(P,false);if(k){P.app.tmForm=k;P.tmBat=100;P.tmBatV=0;tmApply(P,true,k)}};
      window.va=(x,y)=>{G.P.x=x/2;G.P.y=y/2;G.P.ifr=1e9};window.toca=(x,y,q)=>{va(x,y);const t=interactTarget();if(!t||t.kind!=='xact')return 'nada en '+x+','+y+' '+JSON.stringify(t&&t.kind);if(q&&!t.label.includes(q))return 'dice '+t.label;doInteract(t);return ''};
      setInterval(()=>{const m=document.querySelector('#modal');if(m&&!m.hidden)closeModal();if(BOT97.open)bot97Close()},250);window.limpia=()=>{for(const m of MIX.mobs)killMob(m)}}""")
    def ir(id, k='', t=500): pg.evaluate("([i,k])=>{const M=bwDe(i);G.P.inside=i;setMap(M,M.spawn.x,M.spawn.y,'up');G.P.ifr=1e9;closeModal();forma(k)}", [id, k]); pg.wait_for_timeout(t)
    def toca(x, y, q='', t=80):
        r = pg.evaluate("([x,y,q])=>toca(x,y,q)", [x, y, q]); pg.wait_for_timeout(t)
        if r: mal.append(r)
        return r
    def ok(n, c):
        v = pg.evaluate(c)
        if not v: mal.append(n)
        print(('ok  ' if v else 'MAL ') + n, flush=True)
    def foto(n):
        if SAL: pg.wait_for_timeout(500); pg.screenshot(path=f'{SAL}/{n}.png')
    if CUAL in ('todo', 'pir'):
        ir('bw_pir1', 'ascua'); toca(250, 700, 'bloque'); ok('otra forma no puede con el bloque', "()=>!MIX.s.lleva"); pg.evaluate("forma('coloso')"); pg.wait_for_timeout(200)
        toca(250, 700); pg.evaluate("va(576,520)"); foto('p1'); toca(384, 510); ok('bloque en su losa', "()=>MIX.s.b[0].p===0")
        toca(600, 905); toca(576, 510); ok('losa equivocada lo rechaza', "()=>MIX.s.b[2].p<0&&MIX.mobs.length>0"); toca(600, 905); toca(768, 510); toca(890, 745); toca(576, 510); ok('sala 1 superada', "()=>MIX.s.ok&&G.P.mi.pir===1")
        ir('bw_pir2', 'ascua')
        for r in (1, 2):
            for n in range(1, 7):
                x, y = pg.evaluate("n=>P2_B[MIX.s.v.indexOf(n)]", n); toca(x, y + 34)
                if r == 1 and n == 4: pg.evaluate("va(576,640)"); foto('p2')
        ok('sala 2 superada', "()=>MIX.s.ok&&G.P.mi.pir===2")
        ir('bw_pir3', 'ascua'); pg.evaluate("va(576,600)"); pg.wait_for_timeout(300); ok('sin Abisal te saca del agua', "()=>G.P.y*2>880"); pg.evaluate("forma('abisal')"); pg.wait_for_timeout(300)
        for i in range(4):
            x, y = pg.evaluate("i=>P3_V[i]", i); toca(x, y); a = pg.evaluate("i=>P3_A[i]", i)
            if i == 2: pg.evaluate("va(420,470);MIX.s.gol=G.t+9"); foto('p3')
            toca(a, 318); 
        ok('sala 3 superada', "()=>MIX.s.ok&&G.P.mi.pir===3")
        ir('bw_pir4', 'coloso'); ok('laberinto cerrado a los grandes', "()=>blockedFor(G.map,(MI_LAB.x0+8.5*64)/32|0,(MI_LAB.y0+10.5*64)/32|0,0)"); pg.evaluate("forma('pequena')"); pg.wait_for_timeout(200); ok('y abierto a la pequeña', "()=>!blockedFor(G.map,(MI_LAB.x0+8.5*64)/32|0,(MI_LAB.y0+10.5*64)/32|0,0)")
        ok('se llega a los tres escarabajos y a la puerta', """()=>{const M=G.map,V=new Set(),Q=[[M.w/2|0,M.h-3]];const k=(x,y)=>y*M.w+x;V.add(k(...Q[0]));while(Q.length){const[x,y]=Q.pop();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(V.has(k(X,Y))||blockedFor(M,X,Y,0))continue;V.add(k(X,Y));Q.push([X,Y])}}const T=(x,y)=>V.has(k(x/32|0,y/32|0));return P4_E.every(([i,j])=>T(...p4C(i,j)))&&T(608,270)}""")
        for i in range(3):
            x, y = pg.evaluate("i=>p4C(...P4_E[i])", i)
            if i == 1: pg.evaluate("([x,y])=>va(x,y)", [x, y]); foto('p4')
            toca(x, y)
        ok('sala 4 superada', "()=>MIX.s.ok&&G.P.mi.pir===4")
        ir('bw_pir5', 'momia', 2200); foto('p5')
        for _ in range(110):
            pg.evaluate("limpia()"); pg.wait_for_timeout(400)
            if pg.evaluate("()=>!!PIR.jefe"): break
        ok('sale la Momia Escarlata', "()=>!!PIR.jefe"); pg.evaluate("va(672,760)"); pg.wait_for_timeout(1500)
        for mv in ('mr_latigo', 'mr_ojos', 'mr_manos', 'mr_torbellinos', 'mr_gran'):
            pg.evaluate("mv=>{const m=PIR.jefe;m.state='fight';m.ia=m.ia||{};m.ia.act=null;m.busyT=0;m.x=336;m.y=270;va(820,680);MR_MV[mv](m)}", mv); pg.wait_for_timeout({'mr_ojos': 1150, 'mr_gran': 1500, 'mr_torbellinos': 1500, 'mr_manos': 1450}.get(mv, 800))
            if SAL: pg.screenshot(path=f'{SAL}/{mv}.png')
            pg.wait_for_timeout(1300)
        pg.evaluate("()=>{killMob(PIR.jefe)}"); pg.wait_for_timeout(1500); ok('se abre el sarcófago', "()=>PIR.premio===1"); foto('sarcofago'); toca(672, 390, 'sarc'); pg.wait_for_timeout(1600); ok('forma Momia conseguida', "()=>G.P.tmAdn&&G.P.tmAdn.momia===1&&G.P.mi.pir===5")
    if CUAL in ('todo', 'cas'):
        ir('bw_tor1', 'coloso'); toca(210, 660, 'generador'); ok('solo Circuito arranca el generador', "()=>!MIX.s.luz"); pg.evaluate("forma('circuito')"); toca(210, 660)
        # resuelve la red: prueba giros a lo largo del camino con búsqueda
        sol = pg.evaluate("""()=>{const V=MIX.s.V,{w,h}=C1;const rot=(b,n)=>{while(n--)b=c1Gira(b);return b};const vis=new Set();let R=null;const go=(x,y,ent,A)=>{if(R)return;const k=y*8+x;if(x<0||y<0||x>=w||y>=h||vis.has(k))return;vis.add(k);for(let n=0;n<4&&!R;n++){const b=rot(V[y][x],n);if(!(b>>ent&1))continue;for(let d=0;d<4&&!R;d++){if(d===ent||!(b>>d&1))continue;const B=[...A,[x,y,n]];if(x===7&&y===2&&d===1){R=B;return}go(x+c1D[d][0],y+c1D[d][1],(d+2)%4,B)}}vis.delete(k)};const t=performance.now();go(0,2,3,[]);return R}""")
        ok('la red tiene solución', f"()=>{'true' if sol else 'false'}")
        for n, (x, y, k) in enumerate(sol or []):
            if n == len(sol) // 2: pg.evaluate("va(608,700)"); foto('c1')
            for _ in range(k):
                toca(300 + x * 77 + 38, 399 + y * 77 + 38, 'Girar', 20)
        ok('sala 1 del castillo', "()=>MIX.s.ok&&G.P.mi.cas===1"); foto('c1b')
        ir('bw_tor2', 'coloso')
        for i, v in enumerate((1, 1, 0, 1)):
            if pg.evaluate("i=>MIX.s.v[i]", i) != v: x, y = pg.evaluate("i=>[C2.x+(C2_E[i][0]+.5)*80,C2.y+(C2_E[i][1]+.5)*80+44]", i); toca(x, y, 'espejo')
        ok('sin Prisma no llega', "()=>MIX.s.dan.size<3"); pg.evaluate("va(248+6.5*80,388+4.5*80);forma('prisma')"); pg.wait_for_timeout(600); foto('c2'); pg.wait_for_function('()=>MIX.s.ok', timeout=9000); ok('sala 2 del castillo', "()=>MIX.s.ok&&G.P.mi.cas===2")
        ir('bw_tor3', 'coloso')
        for i in range(5):
            x, y = pg.evaluate("i=>C3_S[i]", i); toca(x, y + 6, 'Coger'); pg.evaluate("va(560,770)"); 
            if i == 3: foto('c3')
            toca(672, 726, 'losa'); pg.evaluate("limpia()")
        ok('cuerpo completo', "()=>MIX.s.fase===1")
        for _ in range(110):
            pg.evaluate("limpia()"); pg.wait_for_timeout(300)
            if pg.evaluate("()=>MIX.s.fase===2"): break
        pg.evaluate("va(672,880)"); foto('c3b')
        pg.evaluate("()=>{const f=setInterval(()=>{const S=MIX.s;if(S.fase!==2)return clearInterval(f);va(672,880);if(Math.abs(c3Agu(S))<.24&&G.t>(S.tirT||0))doInteract(interactTarget())},8)}")
        try: pg.wait_for_function("()=>MIX.s.fase>=3", timeout=45000)
        except Exception: pass
        ok('palanca tirada', "()=>MIX.s.fase>=3"); foto('c3c'); pg.wait_for_function('()=>MIX.s.fase!==3', timeout=12000); ok('despierta', "()=>MIX.s.fase===4"); pg.evaluate("va(560,790)"); foto('c3d'); toca(672, 730, 'mano'); pg.wait_for_timeout(1300); ok('forma Frankenstein conseguida', "()=>G.P.tmAdn&&G.P.tmAdn.franken===1&&G.P.mi.cas===3")
    ok('la partida lo guarda', "()=>{const o=serializeP(G.P);return !!o.mi&&!!o.tmAdn}")
    print('errores', er[:6]); print('MAL' if mal or er else 'TODO BIEN', mal[:12]); b.close(); sys.exit(1 if mal or er else 0)
