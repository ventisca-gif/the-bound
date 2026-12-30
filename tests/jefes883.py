"""8.83 (APK): nueve jefes de Bellwood, trastienda del circo y su equipo.
python3 tests/jefes883.py file://$PWD/dist/test.html [1|2|3]  (sin número, las tres partes)"""
import sys; from playwright.sync_api import sync_playwright
U=sys.argv[1]; PA=sys.argv[2:] or ['1','2','3']; mal=[]
def ok(n,v,d=''):
    print(('ok  ' if v else 'MAL ')+n,d,flush=True); v or mal.append(n)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg=b.new_page(viewport={'width':915,'height':412}); er=[]
    pg.on('pageerror',lambda e:er.append(str(e)[:200])); pg.on('console',lambda m:er.append(m.text[:300]) if m.type=='error' and 'net::' not in m.text and 'load resource' not in m.text else None)
    w=pg.wait_for_timeout; q=pg.evaluate
    pg.goto(U); w(2300); pg.click('#tNew'); pg.fill('#ccName','Ana'); pg.click('#ccGo'); w(1400)
    q("()=>{closeModal();G.P.lv=700;calcStats(G.P);G.P.hp=G.P.S.maxhp;G.time=720;BOT97.cap=0;window.INM=1;setInterval(()=>{const m=document.querySelector('#modal');if(m&&!m.hidden)closeModal();for(const b of document.querySelectorAll('button,.bt7 *'))if(/^.?OK.?$/.test(b.textContent.trim())&&b.offsetParent)b.click();if(INM){const P=G.P;P.S.maxhp=1e9;P.hp=1e9;P.dead=false}},16)}")
    if '1' in PA:
        r=q("""()=>{const M=bwMake();setMap(M,896,2010,'up');const W=M.w,D=new Uint8Array(W*M.h),Q=[(G.P.y>>4)*W+(G.P.x>>4)];while(Q.length){const k=Q.pop();if(D[k])continue;D[k]=1;for(const j of [1,-1,W,-W])if(!blockedFor(M,(k+j)%W,(k+j)/W|0,0))Q.push(k+j)}
          return [...Object.keys(E5_J).filter(k=>E6_J[k.slice(3)]).map(k=>[k,E5_J[k].x,E5_J[k].y]),...E6_VO.map(v=>[v[3],v[0],v[1]])].filter(([k,x,y])=>!D[y*W+x])}"""); ok('se llega andando a los cinco jefes y a los grupos',not r,r)
        for k in ['encapuchado','aracno','cristal','voltios','chatarra']:
            q("k=>{const J=E5_J['bw_'+k];setMap(bwDe(J.m),J.x*16+60,J.y*16+30,'left');G.P.inside=J.m}",k); w(1300); ok(k+' sale con su nivel',q("k=>{const m=E5.jefes['bw_'+k];return !!m&&m.lv===E6_J[k].lv&&m.hgt>70}",k))
        q("()=>{const J=E5_J.bw_chatarra,m=E5.jefes.bw_chatarra;m.state='fight';m.busyT=0;if(m.ia)m.ia.act=null;m.hp=m.maxhp*.49}"); w(2500); ok('Chatarra cambia de forma a media vida',q("()=>{const m=E5.jefes.bw_chatarra;return m&&m.arte==='bw_chatarra2'&&!!m.atlas&&m.atlas.px3==='bw_chatarra2'}"))
        q("()=>hitMob(E5.jefes.bw_chatarra,9e12,{})"); w(1500); ok('muere y espera cinco minutos',q("()=>!E5.jefes.bw_chatarra&&E5_J.bw_chatarra.sig>G.t+200"))
        q("()=>{const v=E6_VO[1];setMap(bwDe(BWM),v[0]*16+20,v[1]*16+30,'up')}"); w(2500); r=q("()=>[G.ents.filter(e=>e.mid==='bw_voltio').length,G.P.lv,G.map.id,G.map.camps.filter(c=>c.vo).map(c=>[c.alive.length,c.dead.length])]"); ok('voltios sueltos con nivel 420',r[0]>=3,r)
        q("()=>{INM=0;G.P.lv=60;calcStats(G.P);G.P.hp=G.P.S.maxhp;setMap(bwDe(BWM),896,2010,'up');G.ents=G.ents.filter(e=>!BW_MOB.has(e.mid));for(const c of G.map.camps)c.alive=[];for(const k in E5.jefes)E5.jefes[k]=null;const v=E6_VO[1];setMap(bwDe(BWM),v[0]*16+20,v[1]*16+30,'up')}"); w(1800); ok('con nivel 60 no salen',q("()=>G.ents.filter(e=>e.mid==='bw_voltio'||e.mid==='bw_vendado'||e.mid==='bw_cristal').length")==0)
        q("()=>{G.P.lv=700;calcStats(G.P);INM=1}")
    if '2' in PA:
        q("()=>{const M=bwMakeIn(CIRM);G.P.inside=CIRM;setMap(M,416,236,'up')}"); w(400); q("()=>XACT.bw_circo2[2]({})"); w(2300); ok('se entra en la trastienda por el telón',q("()=>G.map.id==='bw_circo2'&&!G.ents.some(e=>e.boss)"))
        ok('se llega a los carteles y a la salida',q("()=>{const M=G.map,W=M.w,D=new Set(),Q=[(G.P.y>>4)*W+(G.P.x>>4)];while(Q.length){const k=Q.pop();if(D.has(k))continue;D.add(k);for(const j of [1,-1,W,-W])if(!blockedFor(M,(k+j)%W,(k+j)/W|0,0))Q.push(k+j)}return E6_CAR.every(([x])=>D.has(13*W+x)||D.has(12*W+x))&&D.has((M.exit.y-1)*W+M.exit.x)}"))
        for i,k in enumerate(['mantis','melena','acido','bruto']):
            q("i=>{G.P.x=416;G.P.y=480;XACT['bw_cartel'+i][2]({})}",i); w(500); q("i=>XACT['bw_cartel'+(i+1)%4][2]({})",i); ok(k+': sale, y de uno en uno',q("k=>!!E6C.j&&E6C.j.lv===E6_J[k].lv&&G.ents.filter(e=>e.boss&&!e.remove).length===1",k))
            # todos sus ataques, seguidos y sin que se quede fuera de la sala
            r=q("()=>{const m=E6C.j,P=G.P,o=[];for(const v of [...m.def.moves,E5_NOVA[m.mid]]){m.busyT=0;m.stun=0;if(m.ia)m.ia.act=null;m.z=0;E5.haz.length=0;m.state='fight';m.x=416;m.y=420;P.x=460;P.y=440;P.ifr=0;E5_MV[v](m);let g=0;const _h=P.hp;P.hp=1e9;for(let i=0;i<220;i++){G.t+=1/60;updateBoss(m,1/60);for(const f of V33_TICKS)f(1/60);if(P.hp<1e9){g++;P.hp=1e9}P.ifr=0}if(blockedFor(G.map,m.x>>4,m.y>>4,0))o.push('fuera '+v);if(!isFinite(m.x+m.y))o.push('nan '+v)}return o}"); ok(k+': ataques',not r,r)
            q("()=>hitMob(E6C.j,9e12,{})"); w(900); ok(k+': muere y espera',q("k=>!E6C.j&&e6Esp(k)>60",k))
        q("()=>{for(const k in E6C.sig)E6C.sig[k]=0;XACT.bw_cartel0[2]({})}"); w(300); q("()=>exitInterior()"); w(1800); ok('la salida devuelve a la pista y se lleva al artista',q("()=>G.map.id===CIRM&&!E6C.j&&!G.ents.some(e=>e.mid==='bw_mantis')"))
        q("()=>{const M=bwMakeIn(E6_CIR);G.P.inside=E6_CIR;setMap(M,416,600,'up');saveGame(true)}"); w(500); pg.reload(); w(2600); pg.locator('[data-slot]').first.click(); w(1800); ok('se guarda y se recarga dentro',q("()=>G.map.id")=='bw_circo2'); q("()=>{window.INM=1;BOT97.cap=0;setInterval(()=>{const m=document.querySelector('#modal');if(m&&!m.hidden)closeModal();const P=G.P;P.S.maxhp=1e9;P.hp=1e9;P.dead=false},16)}")
    if '3' in PA:
        r=q("()=>{const m=[];for(const k in E6_J){const b='bw_'+k;if(!BOSSES[b]||!OPE[b]||!SCN_TIP[b]||!(b in FO_E)||!mobWhere(b).loc||!PX3_SRC[b])m.push(b);if(OPE[b]&&OPE[b][2].some(f=>!TM_FORMS[f]))m.push('forma '+b);for(const [id] of BWR[b])if(!ITEMS[id]||!itemSources(id).length)m.push(id);if(!itemSources('acc_'+k).length)m.push('acc_'+k)}return m}"); ok('ficha, escáner, cámara, lugar y botín de cada uno',not r,r)
        r=q("()=>{const P=G.P,o={};for(const k in E6_J){const b='bw_'+k;let max=0,rep=0;for(let v=0;v<8;v++){for(const [id] of BWR[b])takeItem(id,99);P.bwrPity={};let n=0;while(bwrFalta(P,b).length&&n<80){n++;bossKilled({mid:b,def:BOSSES[b],lv:E6_J[k].lv,x:P.x,y:P.y,map:G.map.id,boss:true});for(const [id] of BWR[b]){const c=countItem(id);if(c>1){rep++;takeItem(id,c-1)}}}max=Math.max(max,n)}o[k]=[max,rep]}return o}"); ok('el botín sale entero y sin repetir',all(v[0]<80 and v[1]==0 for v in r.values()),r)
        r=q("""async()=>{const P=G.P,mal=[],esp=t=>new Promise(r=>setTimeout(r,t));setMap(bwDe(BWM),51*16,90*16,'right');P.inside=BWM;for(const k in E6_J){const id=E6_J[k].w[0];P.equip.weapon={id,up:0};calcStats(P);refreshLook();G.ents=G.ents.filter(e=>e.type!=='mob');P.dir='right';const m=spawnMob('lobo',60,P.x+26,P.y,0,null);m.map=G.map.id;m.maxhp=m.hp=1e13;m.spd=0;P.e5N=0;for(let i=0;i<4;i++){const h=m.hp;m.x=P.x+26;m.y=P.y;e5Golpe(P,0,E5_W[id]);await esp(i===3?700:220);if(m.hp>=h)mal.push(k+' golpe '+(i+1))}m.remove=true}return mal}"""); ok('las nueve armas pegan, y su cuarto golpe también',not r,r)
        r=q("()=>{const m=[];for(const k in E6_AR){const D=E6_AR[k];for(const [s,x] of [['head','h'],['body','b'],['legs','l'],['feet','f']]){const i=ITEMS['e5_'+x+'_'+k];if(!i||i.slot!==s||i.lv!==D[0]||!(i.def>0))m.push(k+s)}}return m}"); ok('diez armaduras completas',not r,r)
    ok('sin errores',not er,er[:6]); b.close()
print('RESULTADO:','todo bien' if not mal else mal); sys.exit(1 if mal else 0)
