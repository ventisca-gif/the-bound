# 8.32: en las escenas se para el tiempo (enemigos, zonas, veneno) y al terminar NUNCA quedas inmortal.
# python3 tests/escena_pausa.py file://$PWD/dist/test.html [0|1]   (0/1: solo la mitad de los casos, para lanzar las dos a la vez)
import sys; from playwright.sync_api import sync_playwright
url=sys.argv[1]; parte=sys.argv[2] if len(sys.argv)>2 else ''; mal=0
JEFE="const m=spawnMob('%s',P.lv,P.x+70,P.y-10,P.L,null,true);m.map=P.map;m.state='chase';m.aggroR=300;window.M=m;if(!G.ents.includes(m))G.ents.push(m)"
CASOS=[('jefe, se salta',JEFE%'ignaroth','xcSkip()'),('jefe, hasta el final',JEFE%'reyslime','FIN'),('jefe, cambio de mapa a mitad',JEFE%'faraon',"setMap(G.world,118*16,152*16,'down')"),('jefe, desaparece a mitad',JEFE%'nihil','M.remove=true;FIN'),
 ('jefe, mueres a mitad',JEFE%'lienya','P.hp=0;playerDie()'),('jefe, pausa a mitad',JEFE%'vael','G.paused=true;setTimeout(()=>{G.paused=false},400);FIN'),('escena de Navidad',"xmCine([{say:'P',tx:'Hola'},{wait:.4},{say:'P',tx:'Adios'}],()=>{})",'FIN'),('escena rota (se queda a medias)',"xmCine([{wait:60}],()=>{})",'XCN.on=0'),('beso',"SCENE={e:null,kind:'sit',t:0,dur:4,pt:0,done:()=>{}}",''),
 ("transformación, hasta el final","P.cls='transmutador';P.tmIni=2;P.tmFire=false;storage.set('thebound.tmcin','2');tmApply(P,true,'ascua')","FIN"),
 ("transformación, se salta","P.cls='transmutador';P.tmIni=2;P.tmFire=false;storage.set('thebound.tmcin','2');tmApply(P,true,'cefiro')","document.querySelector('#tmCine button').click()"),
 ("transformación, cambio de mapa a mitad","P.cls='transmutador';P.tmIni=2;P.tmFire=false;storage.set('thebound.tmcin','2');tmApply(P,true,'coloso')","setMap(G.world,118*16,152*16,'down')"),
 ("transformación, mueres a mitad","P.cls='transmutador';P.tmIni=2;P.tmFire=false;storage.set('thebound.tmcin','2');tmApply(P,true,'momia')","P.hp=0;playerDie()"),
 ("transformación, pausa a mitad","P.cls='transmutador';P.tmIni=2;P.tmFire=false;storage.set('thebound.tmcin','2');tmApply(P,true,'prisma')","G.paused=true;setTimeout(()=>{G.paused=false},400);FIN"),
 ("transformación corta","P.cls='transmutador';P.tmIni=2;P.tmFire=false;storage.set('thebound.tmcin','c');tmApply(P,true,'bolido')",""),
 ("Hilandera, hasta el final (8.68)","h6Luego(()=>h6Cine([h6Nar('ht5.s1'),h6Nar('ht5.s3')]),0)","FIN"),
 ("el Hueco, con decisión y cambio de mapa","const R=G.P;P.quests.active.ht8={p:[1]};setMap(makeReves(),RV.at[0]*16+8,(RV.at[1]+6)*16,'up');H6.cola.length=0;h6Cine([h6Nar('ht8.e1'),{say:'P',tx:'',ask:[[h6T('ht8.a1'),[h6Nar('ht8.b1')]],[h6T('ht8.a2'),[h6Nar('ht8.b2')]]]},h6Nar('ht8.e4')])","setMap(G.world,118*16,152*16,'down')"),
 ("Lys, se salta (8.68)","h6Cine([h6Nar('ht6.s1'),h6Nar('ht6.s2')])","xcSkip()")]
CASOS[-9:-9]=[("La señal del Brazalete, hasta el final (8.72)","P.cls='transmutador';P.tmIni=3;P.sn={c:0,k:0,p:0};h6Cine([...snLin({},'P.1b P.1f'),{say:'P',tx:'',ask:[[snT('1l'),[snNar('1m')]],[snT('1l2'),[snNar('1n')]]]}],()=>snLimpia(1))","FIN"),
 ("La señal del Brazalete, cambio de mapa","P.cls='transmutador';P.tmIni=3;P.sn={c:0,k:0,p:0};const M=snQ('bw_max',snJunto(4,0),'left');h6Cine([snAnda(M,snJunto(1,0),'left'),...snLin({M},'M.1a M.1c')],()=>snLimpia(1))","setMap(G.world,118*16,152*16,'down')"),
 ("La señal del Brazalete, se salta","P.cls='transmutador';P.tmIni=3;P.sn={c:0,k:0,p:0};h6Cine(snLin({},'P.1b P.1f'),()=>snLimpia(1))","xcSkip()")]
CASOS+=[("Video Club (8.76), hasta el final","P.cls='transmutador';P.tmIni=0;h6Cine([duDice('Copiando'),duYo('No'),duDice('Rebobinando')],()=>{})","FIN"),
 ("Museo (8.76), cambio de mapa","P.cls='transmutador';P.tmIni=0;h6Cine([duDice('Nora'),duYo('Max')],()=>{})","setMap(G.world,118*16,152*16,'down')")]
if parte=='876': CASOS=CASOS[-2:]; parte=''
elif parte in('872','tm','868'): CASOS=CASOS[:-2]
if parte=='872': CASOS=CASOS[-12:-9]; parte=''   # la historia del Transmutador
if parte=='tm': CASOS=CASOS[-9:-3]; parte=''   # solo la cinemática del Transmutador
if parte=='868': CASOS=CASOS[-3:]; parte=''
if parte: CASOS=CASOS[int(parte)::2]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg=b.new_page(viewport={'width':900,'height':420}); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:200])); pg.goto(url)
    pg.evaluate("()=>{localStorage['thebound.aq']='0';localStorage['thebound.escj']='2'}"); pg.wait_for_timeout(2500); pg.click('#tNew'); pg.wait_for_timeout(300); pg.fill('#ccName','Prueba'); pg.click('#ccGo'); pg.wait_for_timeout(2500)
    for n,abre,sigue in CASOS:
        pg.evaluate("""()=>{try{closeModal();closeDialog()}catch(e){} const P=G.P; P.dead=false;P.downed=0; P.lv=300;calcStats(P);P.hp=P.S.maxhp; setMap(G.world,118*16,175*16,'down'); G.fade=0;G.fadeTarget=0; for(const e of G.ents) if(e.type==='mob')e.remove=true;
          const l=window.LB=spawnMob('lobo',290,P.x-150,P.y+40,P.L,null,false); l.map=P.map;l.state='chase';l.atk=0; if(!G.ents.includes(l))G.ents.push(l); }"""); pg.evaluate("()=>{const P=G.P;"+abre+"}")
        for _ in range(60):
            if pg.evaluate("!!SCENE"): break
            pg.wait_for_timeout(50)
        q="[Math.round(G.P.hp),Math.round(LB.x),Math.round(LB.y),!!SCENE]"; a=pg.evaluate(q); pg.evaluate("()=>{hurtPlayer(9999,{lv:300})}"); pg.wait_for_timeout(700); c=pg.evaluate(q); par=a[3] and (a[:3]==c[:3] or 'beso' in n and a[0]<=c[0])
        pg.evaluate("()=>{const P=G.P;window.TOCA=0;"+(sigue.replace('FIN',"TOCA=1") or '')+"}")
        for _ in range(240):
            if not pg.evaluate("()=>{if(TOCA&&XCN.on){xcTap();const o=document.querySelector('#xmCine .xcask button,#xmCine .esco button,#xmCine button.escb');if(o)o.click();if(XCN.cur&&XCN.cur.ask&&typeof escPick==='function')escPick(0)}return !!SCENE}"): break
            pg.wait_for_timeout(60)
        r=pg.evaluate("[!!SCENE,XCN.on,+(G.P.ifr||0).toFixed(2)]")
        pg.evaluate("()=>{const P=G.P;P.dead=false;P.downed=0;P.hp=P.S.maxhp;for(const e of G.ents)if(e.type==='mob'&&e!==LB)e.remove=true}"); pg.wait_for_timeout(2300)
        d=pg.evaluate("()=>{const P=G.P;G.paused=false;P.dead=false;P.downed=0;P.poison=0;P.shield=0;P.hp=P.S.maxhp;const i=P.ifr,h=P.hp;hurtPlayer(500,{lv:300});return [+(i||0).toFixed(2),Math.round(h),Math.round(P.hp),!!SCENE]}")
        ok=par and not r[0] and not r[1] and d[2]<d[1] and not d[3]; mal+=not ok; print('OK ' if ok else 'MAL',n,'| parado',par,'| al cerrar',r,'| golpe 2,3 s despues',d,flush=True)
    print('errores',er); mal+=len(er); b.close()
print('TODO OK' if not mal else f'{mal} FALLOS'); sys.exit(bool(mal))
