"""Paso 1 del Linaje Estelar (8.36): saca los cuerpos sin pelo del motor.  python3 tools/art/linaje/cuerpos.py dist/test.html carpeta_temporal"""
import json,base64,sys,os; from playwright.sync_api import sync_playwright
S=os.path.join(sys.argv[2],'')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg=b.new_page(); pg.on('console',lambda m:'fit' in m.text and print(m.text[:300])); pg.goto('file://'+os.path.abspath(sys.argv[1])); pg.wait_for_timeout(2300)
    r=pg.evaluate("""()=>{const anLook=(id,app)=>{const L=heroLook('guerrero',app,{},{});L.weapon=null;L.off=null;L.back=null;L.scarf=null;L.head=null;L.top={k:'an_gi',m:ANT.gi};L.bot={k:'baggy',m:ANT.gi};L.feet={k:'boots',m:ANT.bota};return L};const FUR=P5(['#4a0a14','#7c1420','#a82030','#cc3844','#e86a68']),AZ=ANT.az,AM=P5(['#7a4a08','#b87c10','#e8b020','#f8d048','#fff09a']);
     const bare=(p,A,s)=>{const {tx0,tw,torsoTop:ty,th,cx,side,up,d}=A,R=tx0+tw-1,sk=A.sk,F=s.fur;
       for(let y=ty;y<ty+th;y++)for(let x=tx0;x<=R;x++){let c=sk[x===tx0?3:x>=R-1?1:2];
         if(F){const dx=Math.abs(x-(cx-.5)),j=y-ty;const topF=A.fem&&j>=1&&j<=4&&(side||up||dx<tw/2-.2);const piel=up?false:side?((x-cx)*d>0&&j>1):A.fem?(j>=5&&dx<tw/2-1):(j>=1&&dx<tw/2-1.2-(j<2?1:0)-(j>5?1:0));if(!piel)c=F[x===tx0?4:x>=R-1?1:(x+y)%3?2:3];if(topF)c=AZ[j===4?1:x===tx0?3:x>=R-1?1:(!side&&!up&&j===2&&(dx>1&&dx<3))?3:2]}
         else if(s.tank&&!( !side&&(x===tx0||x===R)&&y<ty+1))c=AZ[x===tx0?3:x>=R-1?1:2];p.set(x,y,c)}
       if(!s.tank&&!A.fem&&!up&&!side){for(const q of [-1,1]){p.set(cx+(q<0?-2:1),ty+4,sk[1]);p.set(cx+(q<0?-3:2),ty+4,sk[1])}p.set(cx-1,ty+3,sk[1]);p.set(cx,ty+3,sk[1]);p.set(cx-1,ty+6,sk[1]);p.set(cx,ty+6,sk[1])}
       for(let x=tx0;x<=R;x++){p.set(x,ty+th-2,AZ[3]);p.set(x,ty+th-1,AZ[1])}};
     fitKind('body','dz_bare',bare,{skin:true});
     const looks={gi:g=>L=>{},bare:g=>L=>{const k=L.skin.map?L.skin:L.skin;L.top={k:'dz_bare',m:[k[0],k[0],k[1],k[2],k[3]],tank:g==='f'};L.bot={k:'baggy',m:ANT.gi};L.feet={k:'boots',m:ANT.bota}},
       fur:g=>L=>{L.top={k:'dz_bare',m:FUR,fur:FUR};L.bot={k:'baggy',m:AM};L.feet={k:'boots',m:ANT.bota}}};
     const out=[];for(const g of ['m','f'])for(const lk in looks)for(const dir of ['down','left','up'])for(const [an,n] of [['idle',2],['walk',4]])for(let f=0;f<n;f++){
       const L=anLook('gi',{g,skin:1,hair:'negro',hs:14,eyes:'turquesa',bt:0});looks[lk](g)(L);L.hs=HS_M[14];
       const p=new Pix(48,48);p.t=new Uint8Array(48*48);p.tg=0;const L2=L;L2.HSbald=1;drawHero(p,L2,dir,an,f);p.outline(OUTL,false);const q=hdDetail(p,hdMats(L2));const cv=q.canvas();const M=p.meta;
       const m={};for(const k in M)if(typeof M[k]==='number'||typeof M[k]==='boolean'||k==='eyes')m[k]=M[k];out.push({g,lk,dir,an,f,m,png:cv.toDataURL(),t:Array.from(p.t).join('')})}
     return out}""")
    for o in r: open(S+f"{o['g']}_{o['lk']}_{o['dir']}_{o['an']}{o['f']}.png",'wb').write(base64.b64decode(o.pop('png').split(',')[1]))
    print(len(r), r[0]['m']); b.close()
