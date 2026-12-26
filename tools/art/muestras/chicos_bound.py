# estilo The Bound: el Max del juego de ahora y dos vestidos nuevos con la foto
from playwright.sync_api import sync_playwright
import base64,io
from PIL import Image
import os; S=os.environ.get('MX','/tmp/')   # carpeta con n46.html (dist/test.html) y mx/
J="""()=>{ const P=(...a)=>P5(a), BL=P('#6c7288','#a4aac0','#d0d5e4','#eef0f8','#ffffff'), NE=P('#08080c','#14141c','#1e1e28','#32343e','#50525e'), OL=P('#22260f','#3a401c','#565e2c','#737c40','#929a58');
 const LI=P('#4e5898','#7e88cc','#a2ace8','#bcc6f8','#dae0ff'), AZ=P('#142c4a','#20466e','#306494','#4a84b4','#74a8d0'), PB=P('#6e7688','#a8b0c0','#ccd2dc','#e4e8ee','#ffffff');
 const _h=hdDetail; globalThis.hdDetail=function(p,m){const q=_h.apply(this,arguments);try{pinta(q,p)}catch(e){window.ER=e.stack}return q};
 globalThis.hdOrn=()=>{}; let ben=1;
 const pinta=(q,p)=>{const M=p.meta;if(!M||!q.t)return;const W=q.w,H=q.h,o=q.d,t=q.t,cx=M.cx*2,T0=M.tx0*2,T1=(M.tx0+M.tw)*2,ty=M.torsoTop*2,w=(M.torsoTop+(M.th||8))*2,{side,up,d}=M,med=(T0+T1)/2,C=ben?BL:LI;
  const ok=(x,y,g)=>x>=0&&x<W&&y>=0&&y<H&&uA(o[y*W+x])&&t[y*W+x]===g&&o[y*W+x]!==OUTL, den=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(ok(x,y,2))o[y*W+x]=c};
  for(let y=ty;y<w;y++)for(let x=T0-2;x<T1+2;x++){const v=(x-T0)/(T1-T0);den(x,y,C[y>=w-1?1:v<.12?4:v>.86?1:v>.62?2:3])}
  if(ben){ for(let x=T0-2;x<T1+2;x++){den(x,ty,NE[2]);den(x,ty+1,NE[1])} if(side){const f=d<0?T0:T1-3;for(let y=ty;y<w;y++)for(let k=0;k<3;k++)den(f+k,y,NE[k===0?2:1])} else if(!up)for(let y=ty;y<w;y++)for(let k=-2;k<2;k++)den(cx+k,y,NE[k===-2?2:1]); }
  else { if(side){for(let j=0;j<9;j++)for(let k=0;k<9-j;k++)den(med-4+k+(d<0?2:-1),ty+j,AZ[2])} else for(const s of [-1,1])for(let j=0;j<10;j++)for(let k=0;k<4-j*.22;k++)den(s<0?T0+k-(j>5?1:0):T1-1-k,ty+j,AZ[k>3-j*.22-1?0:s<0?3:2]);
    if(!side&&!up){const y=ty+6;for(let k=-3;k<3;k++){den(cx+k,y+1,AZ[0]);den(cx+k,y+2,AZ[k===-2||k===1?4:0])}den(cx-3,y,AZ[0]);den(cx+2,y,AZ[0]);den(cx-1,y+3,AZ[0]);den(cx,y+3,AZ[0])}
    for(let x=T0;x<T1;x++)den(x,ty,AZ[1]); }
  // brazos: manga blanca con ribete negro y reloj en su mano izquierda / manga azul hasta el antebrazo
  for(const [a,b] of side?[[0,W]]:[[0,cx],[cx,W]]){const px=[];let y0=999,y1=-1;for(let y=0;y<H;y++)for(let x=a;x<b;x++)if(ok(x,y,3)){px.push([x,y]);y0=Math.min(y0,y);y1=Math.max(y1,y)}
   const h=y1-y0+1,izq=side?d<0:up?a===0:a>0;for(const [x,y] of px){const v=(y-y0)/h,l=!ok(x-1,y,3),r=!ok(x+1,y,3),i=y*W+x;if(ben){if(v<.42)o[i]=BL[l?4:r?1:3];else if(v<.54)o[i]=NE[l?3:1];else if(izq&&v>=.68&&v<.9)o[i]=NE[l?4:r?1:2]}else if(v<.7)o[i]=AZ[l?3:r?1:2]}
   if(ben&&izq&&px.length){let x0=99,x1=-1;const yy=Math.round(y0+h*.78);for(const [x,y] of px)if(y===yy){x0=Math.min(x0,x);x1=Math.max(x1,x)}const m=(x0+x1)>>1;for(const [k,c] of [[0,'#b8ff6a'],[1,'#4ad83a']])for(const j of [0,1])if(ok(m+k,yy-j,3))o[(yy-j)*W+m+k]=P5([c,c,c,c,c])[0]} }
  // pantalón pirata: pantorrilla en piel; perneras del chico con bolsillo
  const L=q._L||null;
  if(!ben){ // pantorrillas en piel y franja azul del zapato
   for(const [a,b] of side?[[0,W]]:[[0,cx],[cx,W]]){let y0=999,y1=-1;const px=[];for(let y=w-1;y<H;y++)for(let x=a;x<b;x++)if(ok(x,y,1)){px.push([x,y]);y0=Math.min(y0,y);y1=Math.max(y1,y)}const h=y1-y0+1;for(const [x,y] of px){const v=(y-y0)/h,l=!ok(x-1,y,1),r=!ok(x+1,y,1);if(v>=.5&&v<.68)o[y*W+x]=SKINS[0][l?3:r?1:2];else if(v>=.8&&v<.9)o[y*W+x]=AZ[l?3:2]}}
   // horquilla azul en su lado derecho
   if(!up&&(!side||d>0)){const hx=side?cx+5:cx-13,hy=M.torsoTop*2-19;for(let k=0;k<6;k++)for(const j of [0,1]){const x=hx+k,y=hy+j-(k>>1);if(uA(o[y*W+x]))o[y*W+x]=AZ[j?1:4]}} }
 };
 const L0=(b)=>{ben=b;const L=heroLook('guerrero',{g:b?'m':'f',skin:0,hair:b?'castano':'naranja',hs:b?HB:HG,eyes:'verde',bt:b?6:3,top:[0,'blanco'],bot:[0,'negro'],shoe:[0,'negro']},{}, {}); L.top={k:'hawaii',m:b?BL:LI,s:b?BL:LI}; L.bot=Object.assign({},L.bot,{k:'pants',m:b?OL:PB}); L.feet=Object.assign({},L.feet,{k:'shoes',m:b?NE:BL}); L.head=null; L.back=null; L.weapon=null; return L; };
 const out=[]; const C=[['idle','down',0],['walk','left',1],['idle','up',0],['walk','right',1]];
 const put=(L,b)=>{ben=b;const A=buildHeroAtlas(L);const c=document.createElement('canvas');c.width=C.length*A.fw*2;c.height=A.fh*2;const g=c.getContext('2d');C.forEach(([a,d,f],i)=>{const col=A.idx[a]+f,row=['down','left','right','up'].indexOf(d);if(!A.hdL)A.hdL=L;const ok=hdEnsure(A,col,row,true);if(ok)g.drawImage(A.hd,col*A.fw*2,row*A.fh*2,A.fw*2,A.fh*2,i*A.fw*2,0,A.fw*2,A.fh*2);else window.ER='sin hd'});out.push(c.toDataURL().split(',')[1])};
 for(const b of [1,0]) put(L0(b),b); return out; }"""
import sys
hs,bts=sys.argv[1],sys.argv[2]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium');pg=b.new_page();pg.on('pageerror',lambda e:print(e));pg.goto('file://'+S+'n46.html');pg.wait_for_timeout(2500)
    print(pg.evaluate("BODY_T.f.map((q,i)=>i+q.n[0]).join(' ')+' | '+HS_F.map((q,i)=>i+q.n).join(' ')"))
    r=pg.evaluate(J.replace('HB',hs).replace('HG',bts)); print(pg.evaluate('window.ER')); b.close()
I=[Image.open(io.BytesIO(base64.b64decode(x))).convert('RGBA') for x in r]
w,h=I[0].size; W=Image.new('RGBA',(w*4,h*4*len(I)),(96,120,66,255))
for i,q in enumerate(I): q.save(S+f'mx/k{i}.png'); q=q.resize((w*4,h*4),0); W.alpha_composite(q,(0,i*h*4))
W.convert('RGB').save(S+'mx/k.png'); print(W.size)
