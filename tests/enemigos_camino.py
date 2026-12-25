"""Los enemigos rodean los obstáculos (8.34): python3 tests/enemigos_camino.py file://$PWD/dist/test.html [semilla]
Pone enemigos (uno distinto cada vez, también jefes) con árboles, rocas o casas entre ellos y el jugador, y mira si llegan.
Repite las mismas escenas con el movimiento antiguo para comparar. Falla si llega menos del 97 % de los que tienen camino."""
import json, sys
from playwright.sync_api import sync_playwright
JS = r"""(seed)=>{ let s=seed; const rnd=()=>{s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff}; const W=G.world,P=G.P,out={}; G.pSafe=false; P.L=0; P.invis=0;
 const ids=Object.keys(MOBS).filter(k=>MOBS[k].ai!=='passive'&&MOBS[k].ai!=='none'&&MOBS[k].ai!=='ranged'&&!MOBS[k].fly&&!MOBS[k].svBomb&&!MOBS[k].mech&&!MOBS[k].rz8), bos=Object.keys(BOSSES).filter(k=>!BOSSES[k].fly&&!/^(con|shells|syrup|baratie|orange|dawn|logue|jaye)_/.test(k));  /* los de la historia de Dawn llevan su propio movimiento */
 const esc=[]; let tr=0; while(esc.length<160&&tr++<60000){ const o=W.objs[Math.floor(rnd()*W.objs.length)]; if(!o||!/tree|rock|bush|ore|cactus|bld|fence|furn/.test(o.k))continue; const a=rnd()*6.28,r1=22+rnd()*45,r2=22+rnd()*45;
   const m={x:o.px+Math.cos(a)*r1,y:o.py+Math.sin(a)*r1,L:0,hw:4,hh:3},p={x:o.px-Math.cos(a)*r2,y:o.py-Math.sin(a)*r2};
   if(!navBox(W,m.x,m.y,7,4,0,navFree)||!navBox(W,p.x,p.y,5,4,0,navFree)||navLine(W,m,p.x,p.y))continue; G.frame+=5; G.t+=5; const F=navField(W,p.x,p.y,0,true),d=navAt(F,Math.floor(m.x/16),Math.floor(m.y/16)); if(d<0||d>44)continue;
   esc.push({m,p,d,k:o.k,jefe:esc.length%5===4,mid:null}); }
 esc.forEach((e,i)=>{const L=e.jefe?bos:ids;e.mid=L[Math.floor(rnd()*L.length)]});
 const keep=G.ents.slice(), nats=[]; const hp0=hurtPlayer; let hit=0; hurtPlayer=function(){hit++}; 
 for(const on of [false,true]){ NAV.on=on; const R={llegan:0,n:0,t:[],mal:[],xk:{}}; for(const e of esc){ G.ents.length=0; G.ents.push(...keep.filter(q=>q.type!=='mob')); P.x=e.p.x;P.y=e.p.y;P.hp=1e9;P.dead=0; hit=0;
     const m=spawnMob(e.mid,50,e.m.x,e.m.y,0,null,e.jefe); m.state=e.jefe?'fight':'chase'; m.mcd=99; m.cd=e.jefe?99:0; if(e.jefe)m.jfT=undefined; let t=0,ok=0; const lim=10; G.t+=2;
     while(t<lim){ t+=1/30; G.t+=1/30; G.frame++; m.mcd=99; try{updateMob(m,1/30)}catch(x){R.err=String(x)} P.x=e.p.x;P.y=e.p.y; const d=Math.hypot(m.x-P.x,m.y-P.y); if(!e.jefe&&m.state==='return'){break} if(d<=(m.range||15)+8){ok=1;break} }
     m.remove=true; R.n++; if(ok){R.llegan++;R.t.push(t*(m.spd||40)/(e.d*8))} else {R.mal.push([e.mid,e.k,e.d,Math.round(m.x-e.m.x),Math.round(m.y-e.m.y),m.state]); } }
   R.t.sort((a,b)=>a-b); out[on?'nuevo':'antes']={n:R.n,llegan:R.llegan,rodeo:+(R.t[R.t.length>>1]||0).toFixed(2),peor:+(R.t[R.t.length-1]||0).toFixed(2),mal:R.mal.slice(0,12),err:R.err}; }
 hurtPlayer=hp0; G.ents.length=0; G.ents.push(...keep); NAV.on=true; return out }"""
if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(viewport={'width': 960, 'height': 540}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.goto(sys.argv[1]); pg.wait_for_timeout(2000); pg.click('#tNew'); pg.fill('#ccName', 'Ana'); pg.click('#ccGo'); pg.wait_for_timeout(2500)
        r = pg.evaluate(JS, int(sys.argv[2]) if len(sys.argv) > 2 else 7); b.close()
        print(json.dumps(r, ensure_ascii=False)); print('errores', errs); n = r['nuevo']; print('TODO OK' if n['llegan'] >= 0.97 * n['n'] and not errs and not n.get('err') else 'FALLO')
