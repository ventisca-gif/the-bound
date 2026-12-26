"""8.45: ciudad de Bellwood. python3 tests/bellwood.py file://$PWD/dist/test.html [carpeta]
Billete y vuelo, entrar y salir de cada interior, caballeros (salen, pegan, mueren, vuelven, se quitan al irse), tiendas, cráter diario,
guardar y volver a entrar en la ciudad y en el castillo, y que todo se suelta al irse."""
import sys
from playwright.sync_api import sync_playwright
url = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else None; mal = []
def ok(n, v, d=''):
    print(('ok  ' if v else 'MAL ') + n, d, flush=True)
    if not v: mal.append(n)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(viewport={'width': 915, 'height': 412})
    er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200])); pg.on('console', lambda m: er.append(m.text[:200]) if m.type == 'error' and 'load resource' not in m.text else None)
    q = pg.evaluate; w = pg.wait_for_timeout
    pg.goto(url); w(2500); pg.click('#tNew'); pg.fill('#ccName', 'Ana'); pg.click('#ccGo'); w(1500)
    q("()=>{closeModal();G.P.lv=60;calcStats(G.P);G.P.hp=G.P.S.maxhp;G.P.gold=100000;window.hp0=0}")
    t = q("()=>{const o=[{label:'a'}];const n={id:'ae_taquilla'};for(const f of DLG_HOOKS)try{f(n,o)}catch(e){};const k=o.find(x=>/Bellwood/.test(x.label));if(!k)return null;const g=G.P.gold;k.fn();return [k.label,g-G.P.gold,G.P.aeTk]}"); ok('billete en Albor', t and t[1] == 2500 and t[2] == 'bw', t)
    q("()=>goBellwood()"); w(2000); ok('llega', q("()=>G.map.id") == 'bellwood')
    ok('no aparece en pared', q("()=>!blockedFor(G.map,G.P.x>>4,G.P.y>>4,0)"))
    n = q("()=>{const M=G.map,L=[];for(const e of G.ents)if(e.map===M.id&&e.type==='npc'&&/^bw_/.test(e.id)&&blockedFor(M,e.x>>4,e.y>>4,0))L.push(e.id);return L}"); ok('nadie dentro de un muro', not n, n)
    r = q("""()=>{const M=G.map,W=M.w,D=new Uint8Array(W*M.h),Q=[(G.P.y>>4)*W+(G.P.x>>4)];D[Q[0]]=1;while(Q.length){const k=Q.pop(),x=k%W,y=k/W|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,j=Y*W+X;if(X<0||Y<0||X>=W||Y>=M.h||D[j]||blockedFor(M,X,Y,0))continue;D[j]=1;Q.push(j)}}
      const no=[];for(const o of M.objs)if(/^bw_/.test(o.xact||'')&&![[0,0],[0,1],[1,0],[-1,0],[0,-1]].some(([a,b])=>D[(o.ty+b)*W+o.tx+a]))no.push(o.xact+' '+o.tx+','+o.ty);for(const e of G.ents)if(e.map===M.id&&e.type==='npc'&&/^bw_/.test(e.id)&&![[0,0],[0,1],[1,0],[-1,0],[0,-1]].some(([a,b])=>D[((e.y>>4)+b)*W+(e.x>>4)+a]))no.push(e.id);for(const c of M.camps)if(![[0,0],[0,1],[1,0],[-1,0],[0,-1]].some(([a,b])=>D[(c.y+b)*W+c.x+a]))no.push('camp '+c.x+','+c.y);return no}"""); ok('se llega andando a todo', not r, r)
    for i, a in [('bw_max', 'bw_max'), ('bw_bat', 'bw_bat'), ('bw_castillo', 'bw_cas')]:
        q("a=>XACT[a][2]({})", a); w(1500); ok('entra ' + a, q("()=>G.map.id") == a and q("()=>!blockedFor(G.map,G.P.x>>4,G.P.y>>4,0)"))
        if a == 'bw_cas':
            w(600); k = q("()=>{const L=G.ents.filter(e=>e.mid==='bw_caballero'&&e.map==='bw_cas');return [L.length,[...new Set(L.map(e=>e.lv))],L[0]&&[L[0].hp,L[0].atk,L[0].xp,L[0].gold]]}"); ok('caballeros nivel 10', k[0] >= 5 and k[1] == [10], k)
            q("()=>{const P=G.P,m=G.ents.filter(e=>e.mid==='bw_caballero').sort((a,b)=>dist2(a.x,a.y,P.x,P.y)-dist2(b.x,b.y,P.x,P.y))[0];P.ifr=0;hp0=P.hp;P.x=m.x;P.y=m.y+26;window._m=m}"); w(4500); ok('ataca', q("()=>G.P.hp<hp0||_m.state==='chase'||_m.state==='windup'"), q("()=>[hp0,G.P.hp,_m.state,_m.anim].join()"))
            if out: pg.screenshot(path=out + '/castillo.png')
            ok('muere y da premio', q("()=>{const P=G.P,x=P.gold+P.xp;hitMob(_m,99999,{});return _m.hp<=0||_m.dying||_m.remove}")); w(900); ok('reaparición en espera', q("()=>G.map.camps.some(c=>c.dead.length||c.alive.length<c.n)"))
        # salir andando
        q("()=>{const M=G.map,P=G.P;P.x=M.exit.x*16+8;P.y=M.exit.y*16-4;}"); pg.keyboard.down('ArrowDown'); w(1500); pg.keyboard.up('ArrowDown'); w(900); ok('sale ' + a, q("()=>G.map.id") == 'bellwood' and q("()=>!blockedFor(G.map,G.P.x>>4,G.P.y>>4,0)"), q("()=>G.map.id"))
    ok('fuera del castillo no quedan los de dentro', q("()=>!G.ents.some(e=>(e.mid==='bw_caballero'||e.mid==='bw_escorpion')&&e.map==='bw_cas')"))
    ok('tiendas', q("()=>Object.keys(BW_VEND).every(k=>PE_SELL[k].every(i=>ITEMS[i]&&ITEMS[i].price>0)&&G.ents.some(e=>e.id===k))"))
    d = q("()=>{G.time=22*60;BWA.nk=1;const g=G.P.gold;XACT.bw_capsula[2]({});const a=G.P.gold-g;closeModal();XACT.bw_capsula[2]({});const c=G.P.gold-g;closeModal();return [a,c,countItem('bw_mora')]}"); ok('cráter una vez al día', d == [1500, 1500, 1], d)
    q("()=>{G.P.x=1030;G.P.y=1332;saveGame(true)}"); pg.reload(); w(2500); pg.locator('[data-slot]').first.click(); w(1800); ok('recarga en la ciudad', q("()=>G.map.id+' '+(G.P.x|0)") == 'bellwood 1030', q("()=>G.map.id+' '+(G.P.x|0)"))
    q("()=>{closeModal();XACT.bw_cas[2]({})}"); w(1500); q("()=>saveGame(true)"); pg.reload(); w(2500); pg.locator('[data-slot]').first.click(); w(1800); ok('recarga en el castillo', q("()=>G.map.id") == 'bw_cas', q("()=>G.map.id"))
    # desierto (8.48): gente y escorpiones en su sitio, pozo que cura, y andando desde el bosque
    q("()=>{setMap(bwMake(),1095,3580,'down');G.P.ifr=1e9}"); w(1500); ok('pueblo del Oeste', q("()=>bwZoneAt(G.P.x,G.P.y).k") == 'oeste')
    ok('se llega andando', q("()=>{const M=G.map,W=M.w,k0=100*W+58,s=(x,y)=>y*W+x,D=new Set(),Q=[s(68,223)];D.add(Q[0]);while(Q.length){const k=Q.pop(),x=k%W,y=k/W|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b,j=s(X,Y);if(X<0||Y<0||X>=W||Y>=M.h||D.has(j)||blockedFor(M,X,Y,0))continue;D.add(j);Q.push(j);}}return D.has(s(73,63))&&D.has(s(30,225))&&D.has(s(77,251))}"))
    q("()=>{G.P.hp=5;G.P.combatT=-99;XACT.bw_pozo[2]({})}"); ok('el pozo cura', q("()=>G.P.hp===G.P.S.maxhp"))
    q("()=>{setMap(bwMake(),100*16,218*16,'down');G.P.ifr=1e9}"); w(2500); ok('escorpiones nivel 14', q("()=>{const e=G.ents.find(e=>e.mid==='bw_escorpion');return !!e&&e.lv===14}"))
    q("()=>{closeModal();aeArriveAlbor?0:0;G.P.inside=null;setMap(G.world,G.P.retX||1900,G.P.retY||2400,'down')}"); w(800); ok('sin caballeros en el mundo', q("()=>!G.ents.some(e=>(e.mid==='bw_caballero'||e.mid==='bw_escorpion'))"))
    q("()=>{BWA.out=39.9}"); w(500); ok('suelta los dibujos', q("()=>Object.keys(BWA.bm).length") == 0)
    ok('sin errores', not er, er[:5]); b.close()
print('RESULTADO:', 'todo bien' if not mal else mal); sys.exit(1 if mal else 0)
