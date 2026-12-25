"""Formas de la 8.37, paso 1: cuerpos.py dist/test.html .   Paso 2: linaje2.py (hojas.py hace láminas para enseñar)"""
import json,base64,sys,os; from playwright.sync_api import sync_playwright
S=os.path.join(sys.argv[2],'')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg=b.new_page(); pg.on('console',lambda m:'fit' in m.text and print(m.text[:300])); pg.goto('file://'+os.path.abspath(sys.argv[1])); pg.wait_for_timeout(2300)
    r=pg.evaluate("""()=>{const anLook=(id,app)=>{const L=heroLook('guerrero',app,{},{});L.weapon=null;L.off=null;L.back=null;L.scarf=null;L.head=null;L.top={k:'an_gi',m:ANT.gi};L.bot={k:'baggy',m:ANT.gi};L.feet={k:'boots',m:ANT.bota};return L};const FUR=P5(['#4a0a14','#7c1420','#a82030','#cc3844','#e86a68']),AZ=ANT.az,AM=P5(['#7a4a08','#b87c10','#e8b020','#f8d048','#fff09a']);
     const P=(...a)=>P5(a);
     const C={gris:P('#3a4258','#5a6684','#7e8caa','#a4b0c8','#ccd6e6'),negro:P('#08080e','#14141c','#22222e','#363646','#565670'),verde:P('#1e4a10','#2f7418','#4aa524','#6cc838','#a2ea6c'),azul:P('#10304c','#1a4c72','#26709c','#3a92c0','#74c0e0'),azul6:P('#142c50','#204678','#3064a0','#4684c4','#80b2e4'),rojo:P('#4a0610','#8a0e1a','#c41c24','#e83c38','#ff8070'),carm:P('#3a0616','#6c0a2a','#a01430','#d4242c','#ff5a44'),marino:P('#0a0f34','#141c58','#1f2c80','#3044a8','#5c74d4'),indi:P('#14123c','#221e60','#342e88','#4c46b0','#7c78dc')};
     const cuerpo=(p,A,s)=>{const {tx0,tw,torsoTop:ty,th,cx,side,up,d}=A,R=tx0+tw-1,sk=A.sk;const sh=(P,x)=>P[x===tx0?3:x>=R-1?1:2];
       for(let y=ty;y<ty+th;y++)for(let x=tx0;x<=R;x++){const dx=Math.abs(x-(cx-.5)),j=y-ty;let c=sh(sk,x);
         if(s.fur){const piel=up?false:side?((x-cx)*d>0&&j>0):A.fem?(j>=5&&dx<tw/2-1):(dx<tw/2-1.2-(j<1?1:0)-(j>5?1:0));if(!piel)c=s.fur[x===tx0?4:x>=R-1?1:(x+y)%3?2:3];if(A.fem&&j>=1&&j<=4&&(side||up||dx<tw/2-.2))c=s.tf[j===4?1:x===tx0?3:x>=R-1?1:(!side&&!up&&j===2&&dx>1&&dx<3)?3:2]}
         if(s.gi){c=sh(s.gi,x);if(!up&&!side&&j<4&&dx<4-j)c=j<1?sk[2]:s.cam[j===3?1:2];if(side&&(x-cx)*d>1&&j<3)c=j<1?sk[2]:s.cam[2]}
         p.set(x,y,c)}
       if(s.fur&&!A.fem&&!up&&!side){for(const q of [-1,1]){p.set(cx+(q<0?-2:1),ty+3,sk[1]);p.set(cx+(q<0?-3:2),ty+3,sk[1])}p.set(cx-1,ty+2,sk[1]);p.set(cx-1,ty+5,sk[1]);p.set(cx,ty+5,sk[0])}
       for(let x=tx0;x<=R;x++){p.set(x,ty+th-2,s.faja[3]);p.set(x,ty+th-1,s.faja[1])}};
     fitKind('body','af_t',cuerpo,{skin:true});
     const piel=L=>{const k=L.skin;return [k[0],k[0],k[1],k[2],k[3]]};
     const looks={s5:g=>L=>{L.top={k:'af_t',m:C.gris,fur:C.gris,tf:C.verde,faja:C.verde};L.bot={k:'baggy',m:C.azul};L.feet={k:'boots',m:C.verde}},
       s6:g=>L=>{L.top={k:'af_t',m:C.negro,fur:C.negro,tf:C.rojo,faja:C.rojo};L.bot={k:'baggy',m:C.azul6};L.feet={k:'boots',m:C.rojo}},
       s7:g=>L=>{L.top={k:'af_t',m:piel(L),gi:C.carm,cam:C.negro,faja:C.indi};L.bot={k:'baggy',m:C.carm};L.feet={k:'boots',m:C.marino}},
       s8:g=>L=>{L.top={k:'af_t',m:C.gris,gi:C.marino,cam:C.marino,faja:C.verde};L.bot={k:'baggy',m:C.marino};L.feet={k:'boots',m:C.verde}}};
     const out=[];for(const g of ['m','f'])for(const lk in looks)for(const dir of ['down','left','up'])for(const [an,n] of [['idle',2],['walk',4]])for(let f=0;f<n;f++){
       const L=anLook('gi',{g,skin:1,hair:'negro',hs:14,eyes:'turquesa',bt:0});looks[lk](g)(L);L.hs=HS_M[14];
       const p=new Pix(48,48);p.t=new Uint8Array(48*48);p.tg=0;const L2=L;L2.HSbald=1;drawHero(p,L2,dir,an,f);p.outline(OUTL,false);const q=hdDetail(p,hdMats(L2));const cv=q.canvas();const M=p.meta;
       const m={};for(const k in M)if(typeof M[k]==='number'||typeof M[k]==='boolean'||k==='eyes')m[k]=M[k];out.push({g,lk,dir,an,f,m,png:cv.toDataURL(),t:Array.from(p.t).join('')})}
     return out}""")
    for o in r: open(S+f"{o['g']}_{o['lk']}_{o['dir']}_{o['an']}{o['f']}.png",'wb').write(base64.b64decode(o.pop('png').split(',')[1]))
    print(len(r), r[0]['m']); b.close()
