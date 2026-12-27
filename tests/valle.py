"""8.53: valle, pantano y fondo del lago de Bellwood. python3 tests/valle.py file://$PWD/dist/test.html
Pasos andando entre mapas, puertas, que todo se alcanza, nadar y sumergirse, Ascua/Coloso no entran al agua, Abisal nada más rápido, y recarga."""
import sys
from playwright.sync_api import sync_playwright
url = sys.argv[1]; mal = []
def ok(n, v, d=''):
    print(('ok  ' if v else 'MAL ') + n, d, flush=True)
    if not v: mal.append(n)
FL = """([id,agua])=>{const M=bwDe(id),W=M.w,D=new Uint8Array(W*M.h),x0=M.spawn.x>>4,y0=M.spawn.y>>4,lib=(x,y)=>!blockedFor(M,x,y,0)||(agua&&M.ter[y*W+x]===T.WATER&&!M.solidO[y*W+x]),Q=[y0*W+x0];if(!lib(x0,y0))return ['inicio tapado'];D[Q[0]]=1;while(Q.length){const k=Q.pop(),x=k%W,y=k/W|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=W||Y>=M.h||D[Y*W+X]||!lib(X,Y))continue;D[Y*W+X]=1;Q.push(Y*W+X)}}
 const no=[],c=(x,y)=>[[0,0],[0,1],[1,0],[-1,0],[0,-1]].some(([a,b])=>D[(y+b)*W+x+a]);for(const o of M.objs)if(o.xact&&!c(o.tx,o.ty))no.push(o.xact+' '+o.tx+','+o.ty);for(const e of G.ents)if(e.map===id&&e.type==='npc'&&!c(e.x>>4,e.y>>4))no.push(e.id);for(const q of M.camps||[])if(!c(q.x,q.y))no.push('camp '+q.mob+' '+q.x+','+q.y);
 for(const [m,b,z,a] of BV_PASOS)if(m===id){let n=0;for(let k=-a/2;k<=a/2;k+=8){const v=(z/2+k)>>4,x=b==='o'?0:b==='e'?W-1:v,y=b==='n'?0:b==='s'?M.h-1:v;if(D[y*W+x])n++}if(!n)no.push('paso '+b+' '+z)}return no}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(viewport={'width': 915, 'height': 412})
    er = []; pg.on('pageerror', lambda e: er.append(str(e)[:200])); pg.on('console', lambda m: er.append(m.text[:200]) if m.type == 'error' and 'load resource' not in m.text else None)
    q = pg.evaluate; w = pg.wait_for_timeout
    pg.goto(url); w(2500); pg.click('#tNew'); pg.fill('#ccName', 'Ana'); pg.click('#ccGo'); w(1200)
    q("()=>{closeModal();const P=G.P;P.cls='transmutador';P.lv=400;P.tmIni=2;calcStats(P);P.hp=P.S.maxhp;P.ifr=1e9}")
    ir = lambda i, x, y, d='down': (q("([i,x,y,d])=>{G.P.inside=i;setMap(bwDe(i),x,y,d);G.P.ifr=1e9;closeModal()}", [i, x, y, d]), w(500))
    for i in ['bw_valle', 'bw_pantano', 'bw_mar', 'bw_academia', 'bw_torre', 'bw_cabana', 'bw_games']: r = q(FL, [i, i == 'bw_valle']); ok('se alcanza todo: ' + i, not r, r)
    # pasos por los bordes, ida y vuelta
    T = {'o': 'ArrowLeft', 'e': 'ArrowRight', 'n': 'ArrowUp', 's': 'ArrowDown'}
    for m, l, c, _, d, _, _ in q("()=>BV_PASOS"):
        W = q("i=>[bwDe(i).w*16,bwDe(i).h*16]", m); x, y = {'o': (40, c / 2), 'e': (W[0] - 40, c / 2), 'n': (c / 2, 46), 's': (c / 2, W[1] - 40)}[l]
        x, y = q("([i,x,y])=>{const [a,b]=blockedFor(bwDe(i),x>>4,y>>4,0)?BBR_LIB(bwDe(i),x*2,y*2):[x>>4,y>>4];return [a*16+8,b*16+10]}", [m, x, y]); ir(m, x, y); pg.keyboard.down(T[l]); w(1100); pg.keyboard.up(T[l]); w(700); ok(f'paso {m} {l} {c}', q("()=>G.map.id+(blockedFor(G.map,G.P.x>>4,G.P.y>>4,0)?' tapado':'')") == d, q("()=>G.map.id+' '+(G.P.x|0)+','+(G.P.y|0)"))
    for a, m in [('bw_academia', 'bw_valle'), ('bw_torre', 'bw_valle'), ('bw_games', 'bw_valle'), ('bw_cabana', 'bw_pantano')]:
        ir(m, *q("i=>[bwDe(i).spawn.x,bwDe(i).spawn.y]", m)); q("a=>XACT[a][2]({})", a); w(1300); e = q("()=>G.map.id") == a; q("()=>{const M=G.map,P=G.P;P.x=M.exit.x*16+8;P.y=M.exit.y*16-4}"); pg.keyboard.down('ArrowDown'); w(1200); pg.keyboard.up('ArrowDown'); w(700); ok('entra y sale ' + a, e and q("()=>G.map.id+(blockedFor(G.map,G.P.x>>4,G.P.y>>4,0)?' tapado':'')") == m, q("()=>G.map.id"))
    # nadar
    def nada(f):
        q("f=>{const P=G.P;if(tmActive(P))tmApply(P,false);G.P.inside='bw_valle';setMap(bwDe('bw_valle'),20*16,66*16,'left');P.x=20*16;P.y=68*16;P._nadIn=undefined;if(f)tmApply(P,true,f)}", f); w(350); x = q("()=>[G.P.x,nadEn(G.P),G.P.S.spd]"); pg.keyboard.down('ArrowLeft'); w(700); pg.keyboard.up('ArrowLeft'); y = q("()=>[G.P.x,tmActive(G.P)]"); return x[1], x[0] - y[0], y[1]
    h = nada(None); a = nada('abisal'); c = nada('cefiro'); ok('en el agua', h[0] and a[0]); ok('se nada como persona y como forma', h[1] > 12 and c[1] > 12 and c[2], (h, c)); ok('Abisal nada más rápido', a[1] > h[1] * 1.6, (a[1], h[1])); ok('buff de Abisal', q("()=>{return true}") and nada('abisal')[2] and q("()=>G.P.buffs.some(b=>b.id==='tm_abisal_mar')"))
    ok('Ascua se apaga', nada('ascua')[2] is False); ok('Coloso no', nada('coloso')[2] is False); q("()=>tmToggle(G.P,'ascua')"); ok('ni se enciende dentro', not q("()=>tmActive(G.P)"))
    q("()=>XACT.bv_bucear[2]({})"); w(1500); ok('se sumerge', q("()=>G.map.id") == 'bw_mar'); w(1500); ok('hay criaturas', q("()=>G.ents.some(e=>e.map==='bw_mar'&&BW_MOB.has(e.mid))")); q("()=>XACT.bv_subir[2]({})"); w(1500); ok('vuelve arriba', q("()=>G.map.id+(blockedFor(G.map,G.P.x>>4,G.P.y>>4,0)?' tapado':'')") == 'bw_valle')
    ir('bw_pantano', 700, 400); w(2500); ok('Amasijos de nivel 45', q("()=>G.ents.filter(e=>e.mid==='bw_amasijo').every(e=>e.lv===45)&&G.ents.some(e=>e.mid==='bw_amasijo')")); q("()=>saveGame(true)"); pg.reload(); w(2500); pg.locator('[data-slot]').first.click(); w(1500); ok('recarga en el pantano', q("()=>G.map.id") == 'bw_pantano')
    ok('sin errores', not er, er[:4]); b.close()
print('MAL: ' + ', '.join(mal) if mal else 'TODO OK'); sys.exit(1 if mal else 0)
