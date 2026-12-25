"""Trajes de anime (8.36): python3 tests/trajes_anime.py file://$PWD/dist/test.html [captura.png]
Se compran una vez a la Sastra de kimonos, se ponen, el Capitán pirata no vale con cuerpo de mujer, y se ven en todas las estructuras y animaciones."""
import json, sys
from playwright.sync_api import sync_playwright
JS = r"""async()=>{const o={},P=G.P,ok=(k,v)=>{o[k]=!!v};closeModal();
 const ops=()=>{const L=[];for(const h of DLG_HOOKS)try{h(Object.assign({id:'jp_kimono_st'},NPCS.jp_kimono_st),L)}catch(e){}return L}, op=n=>ops().find(x=>x.label.includes(n)), W=()=>P.wardrobe||[];
 P.app.g='f';P.gold=1e6;const n=k=>W().filter(x=>x.startsWith('c_an_'+k)).length;
 ok('mujer: capitán bloqueado',/hombre|male/.test(op(ANT_SETS[2].n).label));op(ANT_SETS[2].n).fn();ok('mujer: no se cobra',P.gold===1e6&&n('cap')===0);
 op(ANT_SETS[0].n).fn();ok('gi comprado',P.gold===750000&&n('gi')===3);op(ANT_SETS[0].n).fn();ok('no se cobra dos veces',P.gold===750000);
 op(ANT_SETS[1].n).fn();ok('segador comprado',P.gold===450000&&n('seg')===4);
 P.gold=1000;P.app.g='m';op(ANT_SETS[2].n).fn();ok('sin oro no se vende',P.gold===1000&&n('cap')===0);P.gold=280000;op(ANT_SETS[2].n).fn();ok('hombre: capitán comprado',P.gold===0&&n('cap')===4);
 wdSlot='body';w28Wear(P,'c_an_cap_body');ok('hombre: se pone',P.cos.body==='c_an_cap_body');const look=()=>heroLook(P.cls,P.app,{},P.cos,{});ok('hombre: se ve',look().top.k==='an_capitan');
 P.app.g='f';ok('mujer: no se ve aunque cambie de cuerpo',look().top.k!=='an_capitan');P.cos={};w28Wear(P,'c_an_cap_body');ok('mujer: no se pone',!P.cos.body);w28Wear(P,'c_an_gi_body');ok('mujer: el gi sí',look().top.k==='an_gi'&&!look().back);
 // todas las estructuras, animaciones y direcciones, con pelo normal y detallado
 let d=0;const mal=[];const e0=console.warn;console.warn=(...a)=>{mal.push(a.map(x=>x&&x.stack||x).join(' ').slice(0,200))};
 for(const S of ANT_SETS)for(const g of ['m','f'])for(let bt=0;bt<BODY_T[g].length;bt++){const cos={};for(const s in S.parts)cos[s]='c_an_'+S.k+'_'+s;const L=heroLook(['guerrero','mago','asesino','arquera'][bt%4]||'guerrero',{g,bt,skin:bt%5,hair:'negro',hs:bt%2?27:56,eyes:'cafe'},{},cos,{}),A=buildHeroAtlas(L);
   const N=A.img.width/A.fw;for(let c=bt%3;c<N;c+=3)for(let r=0;r<4;r++){hdEnsure(A,c,r,true);d++}if(!A.hdL)mal.push('HD falla '+S.k+g+bt)}
 console.warn=e0;o.dibujos=d;o.fallos=mal.slice(0,4);ok('dibujos sin fallos',!mal.length);
 // copia de seguridad: guarda y carga
 saveGame(true);const s=JSON.parse(localStorage.getItem(slotKey(SLOT)));ok('se guarda',s.wardrobe.filter(x=>x.startsWith('c_an_')).length===11);
 ok('lupa',GSIS.some(g=>g[0]==='jp_trajes836'&&g[2]().length===2));makeJapan();const M=G.maps.japon;ok('la flecha lleva a la puerta',!blockedFor(M,ANT_LOC[0],ANT_LOC[1],0)&&M.objs.some(q=>q.ik==='kimono'&&Math.hypot(q.tx-ANT_LOC[0],q.ty-ANT_LOC[1])<2));
 const t=performance.now();for(let i=0;i<20;i++)buildHeroAtlas(heroLook('guerrero',{g:'m',skin:i%5,hair:'negro',hs:0,eyes:'cafe',bt:i%10},{},{body:'c_an_gi_body',legs:'c_an_gi_legs',feet:'c_an_gi_feet'},{}));const t1=performance.now();for(let i=0;i<20;i++)buildHeroAtlas(heroLook('guerrero',{g:'m',skin:i%5,hair:'negro',hs:0,eyes:'verde',bt:i%10},{},{},{}));o.ms_atlas=[+((t1-t)/20).toFixed(1),+((performance.now()-t1)/20).toFixed(1)];
 return o}"""
if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg = b.new_page(viewport={'width': 1000, 'height': 450}, device_scale_factor=2); E = []; pg.on('pageerror', lambda e: E.append(str(e)[:200])); pg.on('console', lambda m: ('hook' in m.text or 'fit:' in m.text) and E.append(m.text[:300]))
        pg.goto(sys.argv[1]); pg.wait_for_timeout(2000); pg.click('#tNew'); pg.fill('#ccName', 'Ana'); pg.click('#ccGo'); pg.wait_for_timeout(2000); r = pg.evaluate(JS)
        if len(sys.argv) > 2:
            pg.evaluate("()=>{const P=G.P;P.app.g='m';P.app.hs=27;P.app.hair='negro';P.cos={body:'c_an_gi_body',legs:'c_an_gi_legs',feet:'c_an_gi_feet'};refreshLook();const M=makeKimonoIn();setMap(M,9*16+8,9*16,'up')}"); pg.wait_for_timeout(1500); pg.evaluate("()=>{closeModal();const e=G.ents.find(q=>q.id==='jp_kimono_st'&&q.map===G.map.id);openDialog(e)}"); pg.wait_for_timeout(2500); pg.screenshot(path=sys.argv[2])
        b.close(); mal = [k for k, v in r.items() if v is False]; print(json.dumps(r, ensure_ascii=False)); print('errores', E[:4]); print('TODO OK' if not mal and not E else 'FALLO ' + str(mal))
