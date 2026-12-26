"""8.40 · Infinito: python3 tests/infinito.py file://<página> — bloqueado y solo con su sombra en el menú; en el mundo (P.lnj=17) cuerpo, melena y los 5 ataques."""
import sys,json; from playwright.sync_api import sync_playwright
JS=r"""async()=>{const R=[],ok=(n,v)=>{R.push([n,!!v])},esp=m=>new Promise(r=>setTimeout(r,m)),P=G.P;closeModal();window.update=()=>{};
 // menú: solo la sombra, sin botones de ropa, músculo ni giro, y sin cargar el dibujo de verdad
 linajeOpen();await esp(400);ok('menú: última de la lista',[...document.querySelectorAll('#modal [data-li]')].pop().dataset.li==='16');linajeVer(16,0);for(let k=0;k<60&&!infImg('so');k++)await esp(25);lnjTick();
 const cv=document.querySelector('#modal canvas'),D=cv.getContext('2d').getImageData(0,0,512,292).data;let os=0,oro=0;for(let i=0;i<D.length;i+=4){if(D[i]<14&&D[i+1]<12&&D[i+2]<20)os++;if(D[i]>150&&D[i+2]<110)oro++}
 ok('menú: es una sombra',os>20000&&oro===0);ok('menú: sin vistazo',!document.querySelector('#lnjR,#lnjU,#lnjD,#lnjM')&&!INF.im.ms&&!INF.im.fs&&!INF.im.mt&&!INF.im.fx);ok('menú: 5 ataques con nombre',Object.values(INF_AT).every(a=>document.querySelector('#modal').textContent.includes(a.n)));closeModal();
 ok('bloqueado: nada lo activa',!P.lnj&&!SAVEKEYS.includes('lnj')&&lnjAtaque('kc')===false&&!INF.a);
 // cuerpos: todas las estructuras, 15 poses, 3 vistas, con y sin tu ropa
 let mal=[],n=0;for(const g of ['m','f'])for(let bt=0;bt<BODY_T[g].length;bt++)for(const own of [0,1]){const s={cls:'guerrero',app:normApp({g,skin:2,hair:'negro',hs:0,eyes:'verde',bt}),gear:{},cos:{},key:'t'+g+bt};for(const d of ['down','left','up']){const V=new Set();for(let f=0;f<15;f++){n++;const r=lnvPinta(lnvLook(s,16,g,own,0),16,own,d,'inf',f);V.add(r.c.toDataURL().length+r.c.toDataURL().slice(-400));if([8,9,14].includes(f)!==!!r.br)mal.push('brazos'+g+bt+f)}if(V.size<9)mal.push(g+bt+d+V.size)}}ok('cuerpos ('+n+') '+mal.slice(0,4),!mal.length);
 // ataques de verdad contra un monstruo, 2 cuerpos × 2 opciones × 4 direcciones
 P.lnj=17;P.lv=300;calcStats(P);mal=[];for(const g of ['m','f']){P.app=normApp(Object.assign({},P.app,{g}));refreshLook();for(const k of [g+'s',g+'t','fx'])for(let q=0;q<80&&!infImg(k);q++)await esp(25)}
 const x0=P.x,y0=P.y,dt=1/60;let ms=0,nf=0,mx=0;for(const g of ['m','f'])for(const mus of [0,1])for(const own of [0,1])for(const [di,dir] of ['down','left','right','up'].entries())for(const k in INF_AT){if((di+mus+own)%2&&k!=='kc'&&k!=='gu')continue;P.app=normApp(Object.assign({},P.app,{g}));P.lnjMus=mus;P.lnjRopa=own;refreshLook();P.x=x0;P.y=y0;P.dead=false;P.busy=0;P.dir=dir;G.fx.length=0;
   const V=DIRV[dir],q=G.ents.find(e=>e.type==='mob')||(window.__m);G.ents=G.ents.filter(e=>e.type!=='mob');const id=Object.keys(MOBS)[0],m=q||spawnMob(id,300,x0,y0,P.L);if(!G.ents.includes(m))G.ents.push(m);window.__m=m;m.map=G.map.id;m.x=x0+V[0]*40;m.y=y0+V[1]*36;m.hp=m.mhp=m.maxhp=1e12;m.dying=0;m.friendly=0;
   if(!lnjAtaque(k)){mal.push('no sale '+k);continue}let c=0;while(INF.a&&c<400){for(const f of V33_TICKS)f(dt);G.t+=dt;c++;if(c%6===0){G.cam.x=P.x-VW/2;G.cam.y=P.y-VH/2;const X=P.x-G.cam.x,Y=P.y-G.cam.y,A=playerAtlas(P),t0=performance.now();infBlit(ctx,A,A.idx.cast,di,X-24,Y-46,48);if(INF.a)infFx(ctx,INF.a,X,Y,1,INF.a.d);const z=performance.now()-t0;ms+=z;nf++;mx=Math.max(mx,z)}}
   if(c>=400||P.busy)mal.push('no acaba '+k);if(!(m.hp<1e12))mal.push('no pega '+k+dir);for(let j=0;j<200;j++){for(const f of V33_TICKS)f(dt)}if(INF.ec.length)mal.push('restos '+k)}
 ok('ataques '+mal.slice(0,5),!mal.length);
 // se corta al morir y al cambiar de mapa; con el modo optimizado también se dibuja
 lnjAtaque('gu');P.dead=true;for(const f of V33_TICKS)f(dt);ok('se corta al morir',!INF.a);P.dead=false;P.busy=0;lnjAtaque('kc');INF.a.map='otro';for(const f of V33_TICKS)f(dt);ok('se corta al cambiar de mapa',!INF.a);P.busy=0;
 const o=OPT.on;OPT.on=true;lnjAtaque('gr');let e=0;try{for(let j=0;j<60;j++){for(const f of V33_TICKS)f(dt);render()}}catch(x){e=x}ok('modo optimizado '+e,!e);OPT.on=o;INF.a=null;P.busy=0;
 const sv=JSON.stringify(typeof saveObj==='function'?saveObj():SAVEKEYS.map(k=>P[k]));ok('no se guarda puesto',!SAVEKEYS.includes('lnj'));delete P.lnj;delete P.lnjMus;delete P.lnjRopa;refreshLook();ok('se quita',!playerAtlas(P).lnj);
 return {R,ms:+(ms/nf).toFixed(3),peor:+mx.toFixed(1),n:nf}}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg=b.new_page(viewport=dict(width=900,height=560)); er=[]; pg.on('pageerror',lambda e:er.append(str(e))); pg.on('console',lambda m:er.append(m.text) if m.type=='error' and 'resource' not in m.text else 0); pg.goto(sys.argv[1]); pg.wait_for_timeout(2300); pg.click('#tNew'); pg.fill('#ccName','Ana'); pg.click('#ccGo'); pg.wait_for_timeout(1500)
    r=pg.evaluate(JS); b.close()
for n,v in r['R']: print('ok ' if v else 'MAL',n)
print('dibujo por cuadro:',r['ms'],'ms · peor',r['peor'],'·',r['n'],'cuadros · errores',er[:4]); bien=all(v for _,v in r['R']) and not er; print('TODO OK' if bien else 'HAY FALLOS'); sys.exit(0 if bien else 1)
