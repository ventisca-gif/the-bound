"""8.49 (APK): robots del bosque de Bellwood, doctor Animal y su laboratorio.
python3 tests/laboratorio.py file://$PWD/dist/test.html [jefe|tm|robots]  (sin parte: las tres; se pueden lanzar a la vez)"""
import sys; from playwright.sync_api import sync_playwright
U=sys.argv[1]; mal=[]
def ok(n,v,d=''):
    print(('ok  ' if v else 'MAL ')+n,d,flush=True); v or mal.append(n)
def abre(p,dpr=1,cls=None):
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg=b.new_page(viewport={'width':915,'height':412},device_scale_factor=dpr); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:200])); pg.on('console',lambda m:er.append(m.text[:300]) if m.type in('error','warning') and 'load resource' not in m.text.lower() and 'willRead' not in m.text and 'GPU' not in m.text else None)
    pg.goto(U); pg.wait_for_timeout(2300); pg.click('#tNew'); pg.fill('#ccName','Ana'); pg.click('#ccGo'); pg.wait_for_timeout(1400); pg.evaluate("()=>{closeModal();G.P.lv=60;calcStats(G.P);G.P.hp=G.P.S.maxhp;G.time=720;setInterval(()=>{const m=document.querySelector('#modal');if(m&&!m.hidden)closeModal()},300)}"); return b,pg,er
Q=sys.argv[2] if len(sys.argv)>2 else ''
if Q in ('','jefe'):
  with sync_playwright() as p:
      b,pg,er=abre(p); q=pg.evaluate; w=pg.wait_for_timeout
      q("()=>XACT.bw_lab[2]({})"); w(2600); ok('se llega a todo',q("()=>{const M=G.map,W=M.w,D=new Set(),Q=[(G.P.y>>4)*W+(G.P.x>>4)];while(Q.length){const k=Q.pop();if(D.has(k))continue;D.add(k);for(const j of [1,-1,W,-W])if(!blockedFor(M,(k+j)%W,(k+j)/W|0,0))Q.push(k+j)}return [LAB.doc,...M.camps.map(c=>({x:c.x*16+8,y:c.y*16+8})),...BD_CAP.map(c=>({x:c[0],y:c[1]}))].map(e=>D.has((e.y>>4)*W+(e.x>>4)))}"))
      q("()=>{const P=G.P;P.x=416;P.y=380;P.ifr=1e9;for(const e of G.ents)if(BIA[e.mid])e.remove=true;LAB.doc.state='chase'}"); w(700)
      r=q("()=>{const P=G.P,m=LAB.doc,o={};window._mv=[];for(const k of m.def.moves){m.busyT=0;m.ia.act=null;let h0;P.ifr=0;P.hp=P.S.maxhp=1e6;P.x=m.x;P.y=m.y+(k==='bd_garra'?30:90);h0=P.hp;bossMove(m,k);for(let i=0;i<150;i++){G.t+=1/60;P.ifr=0;updateMob(m,1/60);for(const f of V33_TICKS)try{f(1/60)}catch(e){o.err=String(e)}for(const f of G.fx){f.t+=0}}o[k]=Math.round(h0-P.hp)}return o}"); print(r); ok('rayo, garras y frascos hacen daño',r['bd_rayo']>0 and r['bd_garra']>0 and r['bd_frascos']>0,r.get('err'))
      r=q("()=>{const m=LAB.doc;m.hp=m.maxhp*.6;updateMob(m,.016);const a=G.ents.filter(e=>e.bdS&&!e.remove).length;m.hp=m.maxhp*.3;m.busyT=0;updateMob(m,.016);return [a,G.ents.filter(e=>e.bdS&&!e.remove).length]}"); ok('suelta bestias',r[0]>=1 and r[1]<=2,r)
      r=q("()=>{const P=G.P,x=[P.lv,P.xp,P.gold,countItem('acc_doctor')];const g=gainXp;hitMob(LAB.doc,9e6,{});return [x,[P.lv,P.xp,P.gold,countItem('acc_doctor')]]}"); w(900); print(r); ok('da experiencia, oro y su disco',r[1][2]>r[0][2] and (r[1][1]>r[0][1] or r[1][0]>r[0][0]) and r[1][3]==1)
      ok('se van las bestias sueltas y no vuelve aún',q("()=>!G.ents.some(e=>e.bdS&&!e.remove&&!e.dying)&&!LAB.doc&&LAB.sig>G.t+200")); q("()=>{LAB.sig=G.t}"); w(700); ok('reaparece',q("()=>!!LAB.doc"))
      # se sale en plena pelea: sin barra de jefe ni restos
      q("()=>{for(const b of document.querySelectorAll('button'))if(/OK/.test(b.textContent)&&b.offsetParent)b.click();LAB.doc.state='chase'}"); w(700); q("()=>{const M=G.map,P=G.P;P.ifr=1e9;P.x=M.exit.x*16;P.y=M.exit.y*16-6}"); pg.keyboard.down('ArrowDown'); w(1500); pg.keyboard.up('ArrowDown'); w(1200); r=q("()=>[G.map.id,G.P.x|0,G.P.y|0,!!G.bossBar,G.ents.filter(e=>e.map==='bw_lab'&&e.type==='mob').length,blockedFor(G.map,G.P.x>>4,G.P.y>>4,0)]"); ok('sale limpio',r[0]=='bellwood' and r[3:]==[False,0,False],r)
      # Transmutador contra un robot y una bestia: pega y gana experiencia
      q("()=>{closeModal();XACT.bw_lab[2]({})}"); w(1800); q("()=>saveGame(true)"); pg.reload(); w(2500); pg.locator('[data-slot]').first.click(); w(1800); ok('recarga dentro',q("()=>G.map.id")=='bw_lab')
      ok('sin errores',not er,er[:6]); b.close()
if Q in ('','tm'):
  with sync_playwright() as p:
      b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg=b.new_page(viewport={'width':915,'height':412}); er=[]; pg.on('pageerror',lambda e:er.append(str(e)[:200])); q=pg.evaluate; w=pg.wait_for_timeout
      pg.goto(U); w(2300); pg.click('#tNew'); pg.fill('#ccName','Ana'); pg.click('#ccGo'); w(1300); q("()=>{closeModal();const P=G.P;P.cls='transmutador';P.lv=40;P.tmIni=3;calcStats(P);P.hp=P.S.maxhp;setMap(bwMake(),27*16,168*16,'down')}"); w(1500)
      r=q("""()=>{const P=G.P,o=[];for(const id of ['bw_dron','bw_droncito','bw_hamster','bw_sapo','bw_cacatua']){const m=spawnMob(id,MOBS[id].lv[0],P.x+20,P.y,0,null);m.map=G.map.id;const h=m.hp,x=P.xp+P.lv*1e7;hitMob(m,P.S.atk,{});const g=h-m.hp;hitMob(m,99999,{});o.push([id,h,g,Math.ceil(h/Math.max(1,g)),P.xp+P.lv*1e7-x])}return o}"""); print(r); ok('Transmutador les pega y gana experiencia',all(x[2]>0 and x[4]>0 for x in r)); ok('sin errores',not er,er[:4]); b.close()
if Q in ('','robots'):
  with sync_playwright() as p:
      b,pg,er=abre(p,2); q=pg.evaluate; w=pg.wait_for_timeout
      q("()=>{setMap(bwMake(),720,226,'up');G.P.ifr=1e9}"); w(1500)
      # bosque: sitios de salida libres y alcanzables; persecución con el jugador dando vueltas entre pinos (simulación rápida)
      r=q("""()=>{const M=G.map,P=G.P,out=[];setMap(M,27*16,168*16,'down');return M.camps.filter(c=>/dron/.test(c.mob)).map(c=>[c.mob,c.lv,c.n,blockedFor(M,c.x,c.y,0)?'TAPADO':'libre'])}"""); print(r)
      w(3000); L=q("()=>G.ents.filter(e=>/bw_dron/.test(e.mid)).map(e=>[e.mid,e.lv,e.hp,e.atk,e.xp,blockedFor(G.map,e.x>>4,e.y>>4,0)])"); print(L); ok('robots 30 y 20',{tuple(x[:2]) for x in L}>={('bw_dron',30),('bw_droncito',20)}); ok('ninguno dentro de un árbol',not any(x[5] for x in L))
      r=q("""()=>{const M=G.map,P=G.P;const pq=window.requestAnimationFrame;let res=[];
        for(const mid of ['bw_dron','bw_droncito']){let choque=0,mov=0,quieto=0,rayos=0,dentro=0,tapado=0,fr=0,seg=0,dmin=1e9;
         for(let s=0;s<14;s++){G.ents=G.ents.filter(e=>e.type!=='mob');BI.fx.length=0;BI.sig=0;let x,y;do{x=(14+Math.random()*30)|0;y=(156+Math.random()*28)|0}while(blockedFor(M,x,y,0)||blockedFor(M,x+1,y,0));
           P.x=x*16+8;P.y=y*16+8;let mx,my,k=0;do{mx=x+((Math.random()*16-8)|0);my=y+((Math.random()*14-7)|0)}while(++k<99&&(blockedFor(M,mx,my,0)||Math.abs(mx-x)+Math.abs(my-y)<5));
           const m=spawnMob(mid,MOBS[mid].lv[0],mx*16+8,my*16+8,0,null);m.map=M.id;m.home={x:P.x,y:P.y};m.state='chase';let ang=Math.random()*6,A0=null,pega=0;
           for(let f=0;f<60*14;f++){const dt=1/60;G.t+=dt;G.frame=(G.frame|0)+1;if(f%60===0)ang+=Math.random()*3-1.5;if(!moveEnt(M,P,Math.cos(ang)*45*dt,Math.sin(ang)*45*dt))ang+=1.5;P.map=M.id;m.home={x:P.x,y:P.y};
            const ox=m.x,oy=m.y;updateMob(m,dt);const sg=m.state==='chase';if(!sg)m.state='chase';fr++;const adv=Math.hypot(m.x-ox,m.y-oy);if(sg&&m.anim==='walk'){mov++;if(adv<m.spd*dt*0.12)choque++}if(blockedFor(M,m.x>>4,m.y>>4,0))dentro++;
            const A=m.ia&&m.ia.act;if(A&&A!==A0){A0=A;if(/rayo/.test(A.k)){rayos++}} const r=BI.fx.find(z=>z.k==='rayo'&&!z.v);if(r){r.v=1;seg++;if(r.A.len<Math.hypot(P.x-m.x,P.y-m.y)-14)tapado++}
            BI.fx=BI.fx.filter(z=>G.t-z.t<z.D)}}
         res.push({mid,seg:fr/60|0,'andando contra algo %':+(100*choque/Math.max(1,mov)).toFixed(1),dentro,rayos,disparos:seg,'dan en un árbol':tapado})}G.ents=G.ents.filter(e=>e.type!=='mob');return res}""")
      for x in r: print(x); ok('no choca '+x['mid'],x['andando contra algo %']<4 and x['dentro']==0 and x['disparos']>20)
      ok('sin errores',not er,er[:6]); b.close()
print('RESULTADO:','todo bien' if not mal else mal); sys.exit(1 if mal else 0)
