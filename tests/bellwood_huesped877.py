"""8.77 (solo APK): Huéspedes en grupos de cuatro por la calle y el Tirano, jefe único. python3 tests/bellwood_huesped877.py file://$PWD/dist/test.html [calle|jefe|botin] [carpeta de capturas]"""
import sys
from playwright.sync_api import sync_playwright
URL = sys.argv[1]; Q = sys.argv[2] if len(sys.argv) > 2 else 'todo'; SAL = sys.argv[3] if len(sys.argv) > 3 else None
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(viewport={'width': 915, 'height': 412}, device_scale_factor=2 if SAL else 1); er = []; mal = []; VI = {}
    pg.on('pageerror', lambda e: er.append(str(e)[:300])); pg.on('console', lambda m: er.append(m.text[:300]) if m.type == 'error' and 'load resource' not in m.text else None)
    pg.goto(URL); pg.wait_for_timeout(2500); pg.click('#tNew'); pg.fill('#ccName', 'Ana'); pg.click('#ccGo'); pg.wait_for_timeout(1200); foto = lambda n: SAL and pg.screenshot(path=f'{SAL}/{n}.png')
    pg.evaluate("()=>{closeModal();const P=G.P;P.tmIni=0;P.lv=200;calcStats(P);P.hp=P.S.maxhp;SETTINGS.autoQ=false;G.time=720;bwMake();window.DN=0;const hp0=hurtPlayer;hurtPlayer=function(...a){DN++;return hp0(...a)};setInterval(()=>{const P=G.P;if(P.S.maxhp<1e9){P.S.maxhp=1e9;P.hp=1e9}P.hp=P.S.maxhp;const m=document.querySelector('#modal');if(m&&!m.hidden)closeModal()},30)}")
    def ok(n, c, a=None):
        v = pg.evaluate(c, a); print('OK  ' if v and (not isinstance(v, list) or v[0]) else 'MAL ', n, v)
        if not (v and (not isinstance(v, list) or v[0])): mal.append(n)
    if Q in ('todo', 'calle'):
        ok('campamentos: tres de cuatro Huéspedes y ningún Tirano', "()=>{const C=BW_MAPAS[BWM]().camps;return [C.filter(c=>c.mob==='bw_huesped'&&c.n===4).length===3&&!C.some(c=>c.mob==='bw_tirano')&&!MOBS.bw_tirano&&!BOSSES.bw_huesped]}")
        pg.evaluate("()=>{const [x,y]=E5_CALLE[0];setMap(BW_MAPAS[BWM](),x*16+8,y*16+80)}"); pg.wait_for_timeout(2500)
        ok('de día, un grupo de cuatro', "()=>{const L=G.ents.filter(e=>e.mid==='bw_huesped'&&!e.dying);return [L.length===4,L.length,L[0]&&L[0].lv]}")
        ok('un poco más alto que el personaje', "()=>{const h=PX3_SRC.bw_huesped.vh;return [h>40&&h<54,h]}"); foto('calle')
        r = pg.evaluate("""async()=>{const V={},W=ms=>new Promise(r=>setTimeout(r,ms));let mx=0,u=new Set;for(let i=0;i<340;i++){await W(50);G.P.ifr=0;for(const e of G.ents)if(e.mid==='bw_huesped'&&e.ia&&e.ia.act&&!u.has(e.ia.act)){u.add(e.ia.act);V[e.ia.act.k]=(V[e.ia.act.k]||0)+1}mx=Math.max(mx,E5.haz.length);const l=G.ents.find(e=>e.mid==='bw_huesped'&&!e.dying);if(l&&i%60===0){G.P.x=E5_CALLE[0][0]*16+8;G.P.y=l.y+(i<240?84:20)}}return [Object.keys(V).sort().join(),mx,JSON.stringify(V)]}"""); print('ataques vistos en 17 s', r); foto('calle2')
        if r[0] != 'e5_salto,golpe,rayo_bw_huesped': mal.append('ataques del Huésped ' + r[0])
        pg.evaluate("()=>{const [x,y]=E5_CALLE[1];G.time=60;setMap(BW_MAPAS[BWM](),x*16+8,y*16+70)}"); pg.wait_for_timeout(2500); ok('de noche, otro grupo de cuatro', "()=>{const L=G.ents.filter(e=>e.mid==='bw_huesped'&&!e.dying&&Math.abs(e.y/16-30)<14);return [L.length===4,L.length]}"); foto('noche')
        pg.evaluate("()=>{G.P.lv=60;calcStats(G.P);G.ents=G.ents.filter(e=>e.mid!=='bw_huesped');for(const c of BW_MAPAS[BWM]().camps)c.alive=[];const [x,y]=E5_CALLE[0];setMap(BW_MAPAS[BWM](),x*16+8,y*16+80)}"); pg.wait_for_timeout(1500); ok('no molestan por debajo del nivel 100', "()=>[!G.ents.some(e=>e.mid==='bw_huesped')]")
    if Q in ('todo', 'jefe'):
        pg.evaluate("()=>{const J=E5_J.bw_tirano;G.P.lv=170;calcStats(G.P);setMap(BW_MAPAS[J.m](),J.x*16+70,J.y*16+8)}"); pg.wait_for_timeout(2500)
        ok('un solo Tirano y es jefe', "()=>{const L=G.ents.filter(e=>e.mid==='bw_tirano');return [L.length===1&&L[0].boss&&L[0].lv===160,L.length,L[0]&&L[0].lv,L[0]&&L[0].maxhp]}")
        pg.wait_for_function("()=>{const m=E5.jefes.bw_tirano;if(m&&m.state==='fight')return 1;if(m){G.P.x=m.x+40;G.P.y=m.y}}", timeout=15000)
        for k in ('ti_rayo', 'ti_grietas', 'ti_embiste', 'ti_nova') * (1 if SAL else 3):
            pg.evaluate("k=>{const m=E5.jefes.bw_tirano;m.ia.act=null;m.busyT=0;m.hp=m.maxhp;G.P.x=m.x+(k==='ti_rayo'?90:70);G.P.y=m.y+14;G.P.ifr=0;G.P.dead=false;E5_MV[k](m)}", k)
            r = pg.evaluate("""async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const d0=DN;let fx={};const m=E5.jefes.bw_tirano,A=m.ia.act;for(let i=0;i<130;i++){await W(33);const P=G.P;P.ifr=0;for(const f of BI.fx)fx[f.k]=1;for(const h of E5.haz)fx['haz_'+h.k]=1;if(m.ia.act!==A)break}await W(60);return [DN-d0,Object.keys(fx).join(),m.ia.act!==A]}""") if not SAL else None
            if SAL:
                for j, t in enumerate((500, 420, 420, 420)): pg.wait_for_timeout(t); foto(f'{k}{j}')
                pg.wait_for_timeout(1200)
            else:
                print(k, r)
                VI.setdefault(k, []).append(bool(r[0]))
                if not r[2]: mal.append(k + ' no acaba')
        mal += [k + ' no pega' for k, v in VI.items() if not any(v)]
        ok('furia a dos tercios', "async()=>{const m=E5.jefes.bw_tirano;m.ia={};m.busyT=0;m.hp=m.maxhp*.5;for(let i=0;i<40;i++){await new Promise(r=>setTimeout(r,50));if(m.ia.g1)return [1]}return [0]}")
    if Q in ('todo', 'botin'):
        ok('el Tirano da su botín de jefe', "()=>{const P=G.P;P.lv=200;setMap(BW_MAPAS[BWM](),80*16+60,137*16);const c=[...BWR.bw_tirano];P.bwrPity=Object.fromEntries(c.map(r=>[r[0],99]));const m=spawnMob('bw_tirano',160,P.x+30,P.y,0,null,true);m.map=BWM;killMob(m);const n=c.filter(r=>r[3](P)).length;return [n===c.length&&!!m.dying,n,c.length]}")
        ok('el Huésped suelta sus 10 piezas con seguro', "()=>{const P=G.P,N=BWR.bw_huesped.length;let k=0;for(let i=0;i<2500&&bwrFalta(P,'bw_huesped').length;i++){const m=spawnMob('bw_huesped',160,P.x+30,P.y,0,null);m.map=BWM;killMob(m);m.remove=true;k++;if(G.ents.length>300)G.ents=G.ents.filter(e=>!e.remove&&!e.dying)}return [N===10&&!bwrFalta(P,'bw_huesped').length,N,k]}")
        ok('dónde: escáner y accesorios', "()=>[mobWhere('bw_huesped').loc[0]===37&&mobWhere('bw_tirano').loc[0]===80&&!!SCN_TIP.bw_huesped&&!!ITEMS.acc_tirano&&!!ITEMS.acc_huesped,mobWhere('bw_huesped').t]")
    print('errores', er); print('MAL ' + str(mal + er) if mal or er else 'TODO OK'); b.close()
