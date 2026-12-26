"""8.52: barrio residencial de Bellwood. python3 tests/barrio.py file://$PWD/dist/test.html
Se pasa andando de la ciudad al barrio por las tres calles y se vuelve; se llega a todas las puertas y vecinos; se entra y se sale de cada casa
(en su puerta); se usa todo lo que hay dentro; lo diario solo da una vez; guardar y volver a entrar; y que todo se suelta al irse."""
import sys
from playwright.sync_api import sync_playwright
mal = []
def ok(n, v, d=''):
    print(('ok  ' if v else 'MAL ') + n, d, flush=True)
    if not v: mal.append(n)
LLEGA = """()=>{const M=G.map,W=M.w,D=new Uint8Array(W*M.h),Q=[(G.P.y>>4)*W+(G.P.x>>4)];D[Q[0]]=1;while(Q.length){const k=Q.pop(),x=k%W,y=k/W|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,j=Y*W+X;if(X<0||Y<0||X>=W||Y>=M.h||D[j]||blockedFor(M,X,Y,0))continue;D[j]=1;Q.push(j)}}
  const no=[];for(const o of M.objs)if(/^b?bw_|^bbr_/.test(o.xact||'')&&!D[o.ty*W+o.tx])no.push(o.xact+' '+o.tx+','+o.ty);for(const e of G.ents)if(e.map===M.id&&e.type==='npc'&&/^bw_|^bbr_/.test(e.id)&&!D[(e.y>>4)*W+(e.x>>4)])no.push(e.id+' '+(e.x>>4)+','+(e.y>>4));return no}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(viewport={'width': 915, 'height': 412}); er = []
    pg.on('pageerror', lambda e: er.append(str(e)[:200])); pg.on('console', lambda m: er.append(m.text[:200]) if m.type == 'error' and 'load resource' not in m.text else None); q = pg.evaluate; w = pg.wait_for_timeout
    pg.goto(sys.argv[1]); w(2500); pg.click('#tNew'); pg.fill('#ccName', 'Ana'); pg.click('#ccGo'); w(1500); q("()=>{closeModal();G.P.lv=60;calcStats(G.P);G.P.hp=G.P.S.maxhp;G.P.gold=5000;G.time=720}")
    esp = lambda i: pg.wait_for_function("i=>G.map.id===i&&!G.fading", arg=i, timeout=6000)
    for k, (y1, y2) in enumerate([(1045, 355), (1405, 735), (1745, 1093)]):
        q("y=>{setMap(bwMake(),111*16-6,y,'right');closeModal()}", y1); w(300); pg.keyboard.down('ArrowRight'); esp('bw_barrio'); pg.keyboard.up('ArrowRight'); y = q("()=>G.P.y"); ok(f'calle {k + 1}: ciudad → barrio', abs(y - y2) < 60 and q("()=>!blockedFor(G.map,G.P.x>>4,G.P.y>>4,0)"), y)
        w(700); pg.keyboard.down('ArrowLeft'); esp('bellwood'); pg.keyboard.up('ArrowLeft'); y = q("()=>G.P.y"); ok(f'calle {k + 1}: barrio → ciudad', abs(y - y1) < 60 and q("()=>!blockedFor(G.map,G.P.x>>4,G.P.y>>4,0)"), y); w(500)
    q("()=>setMap(bwDe('bw_barrio'),24,735,'right')"); w(600); r = q(LLEGA); ok('se llega a todas las puertas y vecinos del barrio', not r, r); ok('trece casas con puerta', q("()=>new Set(G.map.objs.filter(o=>/^bw_|^bbr_/.test(o.xact||'')).map(o=>o.xact+(o.xact==='bbr_llamar'?(o.tx>>1)+','+o.ty:''))).size") >= 13)
    q("()=>setMap(bwMake(),87*16,107*16,'up')"); w(500); r = q(LLEGA.replace('!D[o.ty*W+o.tx]','![0,1,-1,W,-W].some(k=>D[o.ty*W+o.tx+k])').replace('!D[(e.y>>4)*W+(e.x>>4)]','![0,1,-1,W,-W].some(k=>D[(e.y>>4)*W+(e.x>>4)+k])')); ok('en la ciudad se llega a todo (tiendas y sitios de antes)', not r, r); ok('siguen Mr. Smoothy, Max, castillo y las dos casas nuevas', q("()=>['bw_bat','bw_max','bw_cas','bw_taller','bw_musica'].every(k=>G.map.objs.some(o=>o.xact===k))"))
    for i in q("()=>Object.keys(BBR_IN)"):
        q("i=>bwEntra(i)", i); esp(i); w(350); ok('entra ' + i, q("()=>!blockedFor(G.map,G.P.x>>4,G.P.y>>4,0)")); r = q(LLEGA); ok('  se llega a todo', not r, r)
        r = q("""()=>{const M=G.map,no=[];for(const o of M.objs){if(!/^bbr_/.test(o.xact||'')||o.xact==='bbr_alcuarto')continue;try{if(!XACT[o.xact][0]().length)no.push(o.xact);XACT[o.xact][2](o);closeModal()}catch(e){no.push(o.xact+' '+e)}}return no}"""); ok('  todo funciona', not r, r); w(150)
        q("()=>{const M=G.map,P=G.P;P.x=M.exit.x*16+8;P.y=M.exit.y*16-5}"); pg.keyboard.down('ArrowDown'); m = q("i=>BW_IN[i].m", i); esp(m); pg.keyboard.up('ArrowDown'); w(250); ok('  sale a su sitio', q("i=>{const r=BW_IN[i].ret;return Math.hypot(G.P.x-r[0]/2,G.P.y-r[1]/2)<40&&!blockedFor(G.map,G.P.x>>4,G.P.y>>4,0)}", i), q("()=>[G.map.id,G.P.x|0,G.P.y|0].join()"))
    r = q("()=>{G.P.bw={};const g=G.P.gold;XACT.bbr_coche[2]();closeModal();XACT.bbr_coche[2]();closeModal();const n=()=>['bw_mora','bw_fresa','bw_burger','bw_pizza'].reduce((s,i)=>s+countItem(i),0),a=n();XACT.bbr_nevera[2]();XACT.bbr_nevera[2]();closeModal();return [G.P.gold-g,n()-a]}"); ok('nevera y coche, una vez al día', r == [800, 1], r)
    ok('mapa, Lupa y lista de mapas', q("()=>{const M=bwDe('bw_barrio');return !!mapOverview(M)&&otherPOI(M).length>=7&&MAPW_LIST.some(m=>m.id==='bw_barrio')&&LUPA_CIU.some(l=>l[0]==='barrio852')}"))
    q("()=>{setMap(bwDe('bw_barrio'),700,735,'down');G.P.inside='bw_barrio';G.time=1320}"); w(5000); ok('noche: luces y coches', q("()=>BWA.nk===1&&BWA.cars.length>5&&Object.keys(BWA.bm).some(k=>/^lB/.test(k))")); n = q("()=>Object.keys(BWA.bm).filter(k=>/^[sl]/.test(k)).length"); ok('no guarda dibujos de más', n <= 14, n)
    q("()=>saveGame(true)"); pg.reload(); w(2500); pg.locator('[data-slot]').first.click(); w(1800); ok('recarga en el barrio', q("()=>G.map.id") == 'bw_barrio', q("()=>G.map.id+' '+(G.P.x|0)")); q("()=>{closeModal();bwEntra('bw_abuela')}"); esp('bw_abuela'); q("()=>saveGame(true)"); pg.reload(); w(2500); pg.locator('[data-slot]').first.click(); w(1800); ok('recarga en una casa', q("()=>G.map.id") == 'bw_abuela', q("()=>G.map.id"))
    q("()=>{const M=G.world;G.P.inside=null;setMap(M,M.spawn?M.spawn.x:800,M.spawn?M.spawn.y:800,'down');BWA.out=39.8}"); w(2500); ok('al irse se suelta todo', q("()=>Object.keys(BWA.bm).length") == 0); print('errores', er); b.close()
print('FALLOS: ' + '; '.join(mal) if mal or er else 'TODO BIEN'); sys.exit(1 if mal or er else 0)
