"""Muestra (no está en el juego): traje marinero lunar de mujer.  python3 muestra_guardiana_lunar.py <página> <carpeta>
Marinera blanca con cuello azul de rayas, lazo rojo con broche, falda plisada, guantes largos y botas rojas. Solo la ropa; el peinado es uno que ya existe (HS_F 79)."""
import sys,os,io,base64; from PIL import Image; from playwright.sync_api import sync_playwright
JS=r"""()=>{
const BL=P5(['#7c88a8','#a9b4cc','#d9e0ee','#f4f7fc','#ffffff']),AZ=P5(['#0c1644','#16286e','#2340a0','#3a62cc','#6f98f0']),RO=P5(['#5a0620','#940e34','#cc1c48','#ec4468','#ff92a4']),OR=P5(['#7a5208','#b88410','#eab424','#ffd850','#fff6b8']),OUTC=C('#120c16');
fitKind('body','mu_marinera',(p,A)=>{const {tx0,tw,torsoTop:ty,th}=A,R=tx0+tw-1;for(let y=ty;y<ty+th;y++)for(let x=tx0;x<=R;x++)p.set(x,y,BL[x===tx0?4:x===R?1:x===R-1?2:3])},{skin:true});
window.muLook=(hs,hair,bt,skin)=>{const L=heroLook('guerrero',normApp({g:'f',skin,hair,hs,eyes:'azul',bt}),{},{},{}),k=L.skin;L.top={k:'mu_marinera',m:[k[0],k[0],k[1],k[2],k[3]]};L.bot={k:'skirt',m:AZ};L.feet={k:'boots',m:RO};L.limpia=hs===79;L.head=L.back=L.scarf=L.weapon=L.mask=null;return L};
window.muPinta=(L,dir,an,f)=>{const p=new Pix(48,48);p.t=new Uint8Array(2304);p.tg=0;drawHero(p,L,dir,an,f);const M=p.meta,t1=p.t.slice(),d1=p.d.slice();p.outline(OUTL,false);const q=hdDetail(p,hdMats(L));hdOrn(q,p,L);const W=96,o=q.d,t=q.t;
 const cx=M.cx*2,T0=M.tx0*2,T1=(M.tx0+M.tw)*2,ty=M.torsoTop*2,w=(M.torsoTop+M.th)*2,side=M.side,up=M.up,d=M.d,sway=an==='walk'?[1,0,-1,0][f]:0;
 // solo se pinta sobre el cuerpo (nunca sobre el pelo, la cara ni los brazos)
 const libre=(x,y)=>{const i=y*W+x;return x>=0&&y>=0&&x<W&&y<96&&(!uA(o[i])||t[i]===1||t[i]===2||t[i]===0)},set=(x,y,c,g=2)=>{x|=0;y|=0;if(libre(x,y)){o[y*W+x]=c;t[y*W+x]=g}},dentro=(x,y,c)=>{const i=y*W+x;if(uA(o[i])&&t[i]===2)o[i]=c};
 // el dibujo del peinado 79 trae de espalda unos restos marrones sobre la ropa: aquí se quitan (al meterlo hay que limpiar el peinado)
 if(up&&L.limpia)for(let y=ty-1;y<w+4;y++)for(let x=T0;x<T1;x++)if(t[y*W+x]!==3){t[y*W+x]=2;o[y*W+x]=y<ty?OUTC:BL[x===T0?4:x>T1-3?1:3]}
 // ---- botas: vuelta blanca en pico y luna dorada ----
 const u=(x,y)=>(y>>1)*48+(x>>1),bota=(x,y)=>x>=0&&x<W&&y<96&&t1[u(x,y)]===1&&L.feet.m.includes(d1[u(x,y)]);
 for(const [a,b] of side?[[0,W]]:[[0,cx],[cx,W]]){let y0=-1,s=99,e=-1;for(let y=w;y<96&&y0<0;y++)for(let x=a;x<b;x++)if(bota(x,y)){y0=y;break}if(y0<0)continue;for(let x=a;x<b;x++)if(bota(x,y0)){s=Math.min(s,x);e=Math.max(e,x)}
  const c=(s+e)/2;for(let x=s;x<=e;x++){const h=up?1:Math.max(0,2-Math.round(Math.abs(x-c)*.8));for(let y=y0-1;y<=y0+h;y++)if(t[y*W+x]===1||t[y*W+x]===0)o[y*W+x]=BL[x===s?4:x===e?1:3];}
  if(!up){const g=Math.round(side?c+d*1:c);for(const [x,y,k] of [[0,3,3],[-1,4,3],[-1,5,2],[0,6,2]])if(bota(g+x,y0+y))o[(y0+y)*W+g+x]=OR[k]}
  for(let y=y0+4;y<y0+7;y++)if(bota(s+1,y))o[y*W+s+1]=RO[4]}
 // ---- falda plisada ----
 const alto=11,med=(T0+T1)/2,h0=(T1-T0)/2;for(let r=0;r<=alto;r++){const y=w-2+r,h=h0+Math.min(side?3:5,r*.55)+.01;for(let x=Math.ceil(med-h);x<med+h;x++){const v=(x+.5-med)/h,ang=Math.asin(Math.max(-1,Math.min(1,v)))*(side?2.0:2.5)+(r>5?sway*.18:0)+20,k=ang-Math.floor(ang);if(r===alto&&k<.45)continue;
   let c=k<.16?AZ[0]:k<.32?AZ[1]:k<.72?AZ[2]:AZ[3];if(k>.86&&r>3&&v<.4)c=AZ[4];if(v>.72)c=k<.3?AZ[0]:AZ[1];if(r<3&&c!==AZ[0])c=r<2?AZ[1]:c;set(x,y,c)}
  if(r>1&&r<=alto){for(const x of [Math.ceil(med-h)-1,Math.ceil(med+h)])if(libre(x,y))set(x,y,OUTC)}
  if(r===alto)for(let x=Math.ceil(med-h);x<med+h;x++)if(o[y*W+x]!==OUTC&&AZ.includes(o[y*W+x]))set(x,y+1,OUTC);else set(x,y,OUTC)}
 // ---- cinturilla blanca en pico ----
 for(let x=T0;x<T1;x++){const m=side?med:cx,pico=up?0:Math.max(0,Math.round(4-Math.abs(x+.5-(side?med-(-d)*-3:m))*.8));for(let y=w-4;y<w-1+pico;y++)dentro(x,y,BL[y===w-4?1:x===T0?4:x>=T1-3?1:y>=w-2+pico?1:3])}
 // ---- cuello marinero, lazo y broche ----
 const lazo=(X,Y,s,ab,ar)=>{for(let k=1;k<=ar;k++)for(let j=-Math.min(ab,1+k*.75);j<=Math.min(ab,1+k*.75);j++){const y=Math.round(Y+j),e=Math.abs(j)>=Math.min(ab,1+k*.75)-.6;set(X+s*k,y,k===ar?RO[1]:e?RO[j<0?3:1]:k<3?RO[1]:j<-.5?RO[3]:RO[2])}},broche=(X,Y)=>{for(let y=-2;y<2;y++)for(let x=-2;x<2;x++){if((x===-2||x===1)&&(y===-2||y===1))continue;set(X+x,Y+y,x<0&&y<0?OR[4]:x>0||y>0?OR[1]:OR[3])}};
 if(up){for(let j=0;j<9;j++)for(let x=T0;x<T1;x++){const b=j===6||(j<6&&(x===T0+2||x===T1-3));dentro(x,ty+j,b?BL[3]:j===8?AZ[0]:x<T0+2?AZ[3]:x>T1-4?AZ[1]:AZ[2])}
  const Y=w-1;for(const s of [-1,1]){for(let j=0;j<11;j++)for(let k=0;k<3;k++)set(cx-1+s*(2+j*.45)+k+(j>5?sway:0),Y+1+j,k===2||j===10?RO[1]:RO[k?2:3]);lazo(cx-(s<0?1:0),Y,s,4,8)}for(let y=-2;y<3;y++)for(let x=-2;x<2;x++)set(cx+x,Y+y,RO[y===-2?4:x>0?1:3])}
 else if(side){const fr=d<0?T0:T1-1;for(let j=0;j<9;j++)for(let i=0;i<T1-T0;i++){const x=fr-d*i,lim=j<6?99:99,ab=Math.max(0,4-j);if(i<ab)continue;const bajo=i<9?ab+6:99;let c=0;if(i<ab+6-Math.max(0,j-4)*1.5)c=i>ab+2&&i<ab+4?BL[3]:AZ[2];if(i>=T1-T0-9&&j<8)c=j===5?BL[3]:j===7?AZ[0]:AZ[i>T1-T0-3?1:2];if(c)dentro(x,ty+j,c)}
  lazo(fr-d*4,ty+9,d,4,6);lazo(fr-d*3,ty+9,-d,3,5);broche(fr-d*3,ty+9);
  const at=d<0?T1-1:T0,Y=w-1;for(let j=0;j<10;j++)for(let k=0;k<3;k++)set(at-d*(1+j*.4)-d*k-(j>4?sway:0),Y+j,k===2||j===9?RO[1]:RO[k?2:3]);lazo(at+d*1,Y-1,-d,4,7);
  for(let y=Y-5;y<Y+10;y++)for(let x=at-d*9-4;x<=at-d*9+4;x++);}
 else{for(let j=0;j<8;j++)for(const s of [-1,1])for(let k=0;k<9;k++){const x=s<0?cx-1-k:cx+k,h=Math.max(0,3.4-j*.6);if(k<h){dentro(x,ty+j,L.skin[j<2?1:2]);continue}const q=k-h;if(q<7-j*.55)dentro(x,ty+j,q>2.2&&q<3.4?BL[3]:q>6-j*.55?AZ[1]:s<0?AZ[3]:AZ[2])}
  for(let k=-3;k<3;k++)dentro(cx+k,ty,RO[k<0?3:2]);
  for(const s of [-1,1]){for(let j=0;j<4;j++)for(let k=0;k<3;k++)set((s<0?cx-1:cx)+s*(1+j*.6+k),ty+12+j,j===3?RO[1]:RO[k===1?3:2]);lazo(s<0?cx-1:cx,ty+10,s,3,7)}broche(cx,ty+10)}
 // ---- brazos: manga corta blanca, vuelta roja enrollada y guante largo ----
 for(const [a,b] of side?[[0,W]]:[[0,cx],[cx,W]]){let y0=99,y1=-1;for(let y=0;y<96;y++)for(let x=a;x<b;x++)if(t[y*W+x]===3&&uA(o[y*W+x])&&o[y*W+x]!==OUTL){y0=Math.min(y0,y);y1=Math.max(y1,y)}if(y1<0)continue;const n=y1-y0+1,g=Math.round(n*.5);
  for(let y=y0;y<=y1;y++){let s=-1;for(let x=a;x<b;x++){const i=y*W+x;if(t[i]!==3||!uA(o[i])||o[i]===OUTL)continue;if(s<0)s=x;const j=x-s,r=y-y0,k=y1-y;let c=null;if(k<g)c=BL[j===0?4:j>3?1:k===1&&j===2?1:3];else if(k<g+3)c=RO[k===g+1?3:j>3?0:1+(j<2?1:0)];else if(r<3)c=BL[r===2?1:j===0?4:2];if(c)o[i]=c}}}
 // contorno de lo que sobresale (lazo de atrás)
 const ad=[];for(let y=ty;y<95;y++)for(let x=1;x<95;x++){const i=y*W+x;if(!uA(o[i])&&[i-1,i+1,i-W,i+W].some(n=>t[n]===2&&RO.includes(o[n])))ad.push(i)}for(const i of ad)o[i]=OUTC;
 return q.canvas()};
const Z=[];const hoja=(L,cols)=>{const c=mkCanvas(96*cols.length,96),x=c.getContext('2d');cols.forEach(([d,a,f],i)=>{if(d==='right'){x.save();x.translate(96*(i+1),0);x.scale(-1,1);x.drawImage(muPinta(L,'left',a,f),0,0);x.restore()}else x.drawImage(muPinta(L,d,a,f),96*i,0)});return c.toDataURL()};
const V=['down','left','right','up'];return {fijo:hoja(muLook(79,'rubio',0,0),V.map(d=>[d,'idle',0])),otras:[[1,'castano',1,2],[86,'negro',4,3],[82,'blanco',6,0],[50,'rosa',8,1],[2,'azul',10,4]].map(a=>hoja(muLook(...a),[['down','idle',0]])),anda:V.map(d=>hoja(muLook(79,'rubio',0,0),[0,1,2,3].map(f=>[d,'walk',f])))}}"""
if __name__=='__main__':
    out=os.path.join(sys.argv[2],'')
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); pg=b.new_page(); pg.goto('file://'+os.path.abspath(sys.argv[1])); pg.wait_for_timeout(2300); pg.click('#tNew'); pg.fill('#ccName','Ana'); pg.click('#ccGo'); pg.wait_for_timeout(1500); r=pg.evaluate(JS); b.close()
    im=lambda u:Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA'); fo=(74,92,140)
    def pon(s,i,x,y,k): i=i.crop((8,6,88,96)).resize((80*k,90*k),0); s.paste(i,(x,y),i)
    A=im(r['fijo']); s=Image.new('RGB',(1640,460+280),fo)
    for i in range(4): pon(s,A.crop((96*i,0,96*i+96,96)),5+i*410,5,5)
    for i,u in enumerate(r['otras']): pon(s,im(u),40+i*320,468,3)
    s.save(out+'lunar.png'); F=[]
    for f in range(4):
        s=Image.new('RGB',(1280,360),fo); [pon(s,im(r['anda'][i]).crop((96*f,0,96*f+96,96)),i*320,0,4) for i in range(4)]; F.append(s.quantize(200,dither=0))
    F[0].save(out+'lunar_camina.gif',save_all=True,append_images=F[1:],duration=130,loop=0)
