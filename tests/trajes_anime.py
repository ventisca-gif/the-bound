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
 // peinado Púas rebeldes: sale en las 4 direcciones y en todas las estructuras, y deja ver los dos ojos
 {let n=0,mal2=[];for(const [g,T] of [['m',HS_M],['f',HS_F]])T.forEach((h,hs)=>{if(!h.r8HD||!/^puas/.test(h.r8HD))return;n++;for(let bt=0;bt<BODY_T[g].length;bt++)for(const dir of ['down','left','right','up']){const L=heroLook('mago',{g,bt,hs,skin:1,hair:'dz_oro',eyes:'cafe'},{},{},{});L.weapon=null;const D=x=>{const p=new Pix(48,48);p.t=new Uint8Array(2304);p.tg=0;drawHero(p,x,dir,'idle',0);return [hdDetail(p,hdMats(x)),p.meta]};const [q,m]=D(L),c=D(Object.assign({},L,{hs:HS_M[14]}))[0];
   let pelo=0;for(let i=0;i<q.d.length;i++)if(q.d[i]!==c.d[i])pelo++;if(pelo<900)mal2.push(g+hs+bt+dir+' sin pelo '+pelo);
   if(dir==='down')for(const e of m.eyes){let t=0,k=0;for(let y=(m.ey+1)*2;y<(m.ey+3)*2;y++)for(let x=e*2;x<e*2+4;x++){k++;if(q.d[y*96+x]!==c.d[y*96+x])t++}if(t>k*.4)mal2.push(g+hs+' cuerpo '+bt+' ojo tapado '+t+'/'+k)}}});
  o.pelo=mal2.slice(0,6);ok('peinado Púas rebeldes',n===3&&!mal2.length)}
 // Linaje Estelar: 16 formas bloqueadas con vistazo previo; no da nada y la animación se apaga al cerrar
 {const antes=JSON.stringify([P.sr,P.srF,P.gold]),esp=m=>new Promise(r=>setTimeout(r,m));transOpen();ok('linaje: tarjeta',document.querySelector('#lnjCard'));linajeOpen();const c=document.querySelectorAll('#modal [data-li]');ok('linaje: 16 formas bloqueadas',c.length===16&&[...c].every(x=>x.textContent.includes('\u{1F512}')));
  let v=0;for(let i=0;i<16;i++)for(let d=0;d<3;d++){linajeVer(i,d);for(let k=0;k<20&&!lnjImg(i);k++)await esp(25);LNV.n=0;const q=document.querySelector('#modal canvas');lnjDraw(q,i,d,3);const G_=(e)=>e.getContext('2d').getImageData(0,0,e.width,e.height).data,D=G_(q),B=G_(lnjBg(i)),N=[0,0];for(let z=0;z<D.length;z+=4)if(D[z]!==B[z]||D[z+1]!==B[z+1])N[(z/4%q.width)<q.width/2?0:1]++;if(Math.min(...N)>6000)v++;else mal.push('vista '+i+'/'+d+' '+N)}
  o.vistas=v;ok('linaje: 48 vistas dibujadas',v===48);const q=document.querySelector('#modal canvas'),t0=performance.now();for(let k=0;k<60;k++)lnjDraw(q,2,0,k);q.getContext('2d').getImageData(0,0,1,1);o.linaje_ms=+((performance.now()-t0)/60).toFixed(2);closeModal();await esp(300);linajeVer(12,0);{const alto=new Set();for(let k=0;k<8;k++){const c=document.createElement('canvas');c.width=184;c.height=176;const x=c.getContext('2d');x.drawImage(LNJS.im[12],k*184,0,184,176,0,0,184,176);const D=x.getImageData(0,0,184,176).data;let y=0;while(y<176){let h=0;for(let q=0;q<184;q++)if(D[(y*184+q)*4+3]){h=1;break}if(h)break;y++}alto.add(y)}o.bote=[...alto];ok('linaje: el coloso rebota',Math.max(...alto)-Math.min(...alto)>=12)}closeModal();await esp(300);ok('linaje: se apaga al cerrar',LNJS.tm===0);ok('linaje: no cambia el personaje',JSON.stringify([P.sr,P.srF,P.gold])===antes)}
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
