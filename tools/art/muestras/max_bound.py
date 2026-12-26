# estilo The Bound: el Max del juego de ahora y dos vestidos nuevos con la foto
from playwright.sync_api import sync_playwright
import base64,io
from PIL import Image
import os; S=os.environ.get('MX','/tmp/')   # carpeta con n46.html (dist/test.html) y mx/
J="""()=>{ const P=(...a)=>P5(a), CAM=P('#4a0a16','#8e1526','#c02a3a','#dc4452','#f27880'), FL=P('#a83c1c','#c85428','#ea7c40','#f8a862','#ffd09a');
 const L0=(bt)=>{const L=heroLook('guerrero',{g:'m',skin:0,hair:'gris',hs:MXH,eyes:'cafe',bt,top:[0,'rojo'],bot:[0,'marino'],shoe:[0,'marron']},{}, {}); L.top={k:'hawaii',m:CAM,s:FL,flor:1}; L.bot=Object.assign({},L.bot,{k:'pants',m:CLOTH.marino}); L.feet={k:'boots',m:CLOTH.marron}; L.head=null; L.back=null; L.weapon=null; return L; };
 const _h=hdDetail; let AH='down'; const _d=drawHero;
 globalThis.hdDetail=function(p,m){const q=_h.apply(this,arguments);try{pinta(q,p)}catch(e){window.ER=e.stack}return q};
 const TE=P('#8a90a6','#bcc2d2','#e6eaf2','#f6f8fc','#ffffff'), SU=P('#6a4a24','#a47a40','#c89a60','#d8b070','#e8c890'), PE=P('#444856','#6e7482','#9aa0ae','#c2c7d0','#eceef4');
 const pinta=(q,p)=>{const M=p.meta;if(!M||!q.t)return;const W=q.w,H=q.h,o=q.d,t=q.t,cx=M.cx*2,T0=M.tx0*2,T1=(M.tx0+M.tw)*2,ty=M.torsoTop*2,w=(M.torsoTop+(M.th||8))*2,{side,up,d}=M,med=(T0+T1)/2;
  const den=(x,y,c)=>{x=Math.round(x);y=Math.round(y);const i=y*W+x;if(x>=0&&x<W&&y>=0&&y<H&&uA(o[i])&&t[i]===2&&o[i]!==OUTL)o[i]=c};
  for(let y=ty;y<w;y++)for(let x=T0-2;x<T1+2;x++){const v=(x-T0)/(T1-T0);den(x,y,CAM[y>=w-2?1:v<.1?3:v<.3&&y<ty+7?3:v>.86?1:v>.66?2:2])}
  const FF=[[0,-1,2],[-1,0,2],[1,0,2],[0,1,1],[0,0,3]], flor=(x,y,F=den)=>{for(const [a,b,c] of [[0,-2,2],[1,-2,2],[-1,-1,2],[2,-1,2],[-1,0,2],[2,0,1],[0,1,1],[1,1,1],[0,-1,3],[1,-1,2],[0,0,2],[1,0,1]])F(x+a,y+b,FL[c]);F(x,y-1,CAM[0]);};
  if(side){const m=d<0?1:-1;flor(med-5*m,ty+4);flor(med+4*m,ty+6);flor(med-4*m,ty+12);flor(med+5*m,ty+14)}
  else if(up){flor(T0+4,ty+4);flor(cx,ty+8);flor(T1-6,ty+4);flor(T0+5,ty+13);flor(T1-7,ty+13)}
  else{for(let j=0;j<8;j++){const h=Math.max(0,4-j*.55);for(let k=0;k<h;k++){den(cx-1-k,ty+j,TE[j<1?1:3]);den(cx+k,ty+j,TE[j<1?1:2])}for(const s of [-1,1])for(let k=0;k<3;k++)den(s<0?cx-1-Math.ceil(h)-k:cx+Math.ceil(h)+k,ty+j,k===2?CAM[j>5?1:0]:CAM[s<0?4:3])}
   for(let y=ty+8;y<w;y++)den(cx,y,CAM[0]);for(const y of [ty+10,ty+14])den(cx+1,y,TE[3]);flor(T0+3,ty+5);flor(T1-5,ty+6);flor(cx-6,ty+11);flor(cx+5,ty+13);flor(T0+2,ty+16);}
  // mangas: roja con una flor; el antebrazo queda en piel
  for(const [a,b] of side?[[0,W]]:[[0,cx],[cx,W]]){let y0=99,x0=99,x1=-1;for(let y=0;y<H;y++)for(let x=a;x<b;x++){const i=y*W+x;if(t[i]===3&&uA(o[i])&&CAM.includes(o[i])){y0=Math.min(y0,y);x0=Math.min(x0,x);x1=Math.max(x1,x)}}if(y0<99){const F=(x,y,c)=>{const i=y*W+x;if(t[i]===3&&CAM.includes(o[i]))o[i]=c};flor((x0+x1)>>1,y0+4,F)}}
 };
 const out=[]; const C=[['idle','down',0],['walk','left',1],['idle','up',0],['walk','right',1]];
 const put=L=>{const A=buildHeroAtlas(L);try{hdEnsure(A,0,0,true);if(!A.hdL){A.hdL=L;hdBuild(A,0,0)}}catch(e){window.ER=e.stack}const c=document.createElement('canvas');c.width=C.length*A.fw*2;c.height=A.fh*2;const g=c.getContext('2d');C.forEach(([a,d,f],i)=>{const col=A.idx[a]+f,row=['down','left','right','up'].indexOf(d);const ok=hdEnsure(A,col,row,true);if(ok)g.drawImage(A.hd,col*A.fw*2,row*A.fh*2,A.fw*2,A.fh*2,i*A.fw*2,0,A.fw*2,A.fh*2);else{g.imageSmoothingEnabled=false;g.drawImage(A.img,col*A.fw,row*A.fh,A.fw,A.fh,i*A.fw*2,0,A.fw*2,A.fh*2)}});out.push(c.toDataURL().split(',')[1])};
 for(const bt of BTS) put(L0(bt)); return out; }"""
import sys
hs,bts=sys.argv[1],sys.argv[2]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium');pg=b.new_page();pg.on('pageerror',lambda e:print(e));pg.goto('file://'+S+'n46.html');pg.wait_for_timeout(2500)
    print(pg.evaluate("BODY_T.m.map((q,i)=>i+q.n[0]).join(' ')+' | '+HS_M.map((q,i)=>i+q.n).join(' ')"))
    r=pg.evaluate(J.replace('MXH',hs).replace('BTS',bts)); print(pg.evaluate('window.ER')); b.close()
I=[Image.open(io.BytesIO(base64.b64decode(x))).convert('RGBA') for x in r]
w,h=I[0].size; W=Image.new('RGBA',(w*4,h*4*len(I)),(96,120,66,255))
for i,q in enumerate(I): q.save(S+f'mx/c{i}.png'); q=q.resize((w*4,h*4),0); W.alpha_composite(q,(0,i*h*4))
W.convert('RGB').save(S+'mx/c.png'); print(W.size)
