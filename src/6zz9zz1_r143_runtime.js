// Approved detailed creature art. Only explicitly tagged enemy/boss definitions are intercepted.
const R143_DESIGNS=[R143_DATA_1,R143_DATA_2,R143_DATA_3,R143_DATA_4,R143_DATA_5,R143_DATA_6,R143_DATA_7,R143_DATA_8,R143_DATA_9,R143_DATA_10,R143_DATA_11,R143_DATA_12,R143_DATA_13].flat();
const R143_OF=new Map(R143_DESIGNS.map(s=>[s.id,s])),R143_BEFORE={mobs:JSON.stringify(MOBS),bosses:JSON.stringify(BOSSES)};
const R143_PROTECTED={drawHero,npcAtlas,heroLook,buildHeroAtlas,npcs:Object.entries(NPCS).map(([id,d])=>[id,d,d.look])};
const R143_EXCLUDED=['slime_v','slime_a','imitador','B_nihil','B_lienya'];
for(const S of R143_DESIGNS){if(R143_EXCLUDED.includes(S.id))throw Error('Excluded redesign '+S.id);const D=S.boss?BOSSES[S.id.slice(2)]:MOBS[S.id];if(!D)throw Error('Unknown redesign '+S.id);S.originalArt=D.art;const art=D.art.slice();Object.defineProperty(art,'r143',{value:S.id,enumerable:false});D.art=art;}
const R143_IMAGES=new Map(),R143_ATLASES=new Map(),R143_FRAMES=new Map();
const R143_LIMIT={images:16*1024*1024,atlases:24*1024*1024,frames:(navigator.deviceMemory<4?30:48)*1024*1024};
const R143_BYTES={images:0,atlases:0,frames:0};
function r143Get(m,k){const v=m.get(k);if(!v)return null;m.delete(k);m.set(k,v);return v.value;}
function r143Put(m,k,value,bytes,kind){if(m.has(k)){R143_BYTES[kind]-=m.get(k).bytes;m.delete(k);}m.set(k,{value,bytes});R143_BYTES[kind]+=bytes;while(R143_BYTES[kind]>R143_LIMIT[kind]&&m.size>1){const key=m.keys().next().value;R143_BYTES[kind]-=m.get(key).bytes;m.delete(key);}return value;}
function r143Source(S){let item=r143Get(R143_IMAGES,S.id);if(item)return item;const image=new Image();item={image,ready:false,promise:null};item.promise=new Promise((resolve,reject)=>{image.onload=()=>{item.ready=true;resolve(item);};image.onerror=()=>reject(Error('Creature source '+S.id));});image.src=S.image;return r143Put(R143_IMAGES,S.id,item,S.cell*S.cell*5*4,'images');}
let r143Legacy;
// 8.29 · LÁMINAS ANIMADAS. Sergio: «igualitos a su lámina original». El dibujo se usa a su resolución real (antes se
// encogía o estiraba dos veces) y se mueve por partes: patas que se levantan de una en una, brazos, alas, cola y capa.
// 8 cuadros al andar, 7 al atacar (con la pose de ataque de la lámina), 4 en reposo y golpe. Los cuadros se preparan en
// ratos libres (r143Work), nunca al dibujar: mientras falta uno se ve el de reposo.
const R143_IDX={walk:0,atk:8,cast:8,idle:15,hurt:19},R143_FR={walk:8,atk:8,cast:8,idle:4,hurt:1};
const R143_MOV={};for(const[k,l]of Object.entries({
 toga:'tejedor_hueco brujo_sapo heraldo_lunar B_vael B_rey_esqueleto B_rey_campanas B_gran_sapo B_sin_nombre B_tsp_rey B_tsp_marco B_alfa_nocturno B_heraldo_sonrisa',
 float:'centinela_aeris B_coloso_aeris golem_vacio B_senor_tormentas',hop:'sapo_abisal',alado:'B_archidemonio B_eco_vencido'}))for(const id of l.split(' '))R143_MOV[id]=k;
// láminas cuya pose de ataque mira a la izquierda, y las que de frente no usan esa pose porque está de lado
const R143_IZQ=new Set(['lobo_nocturno','escarabajo_acero','huargo_espectral','B_sierpe_lienzo']),R143_LADO=new Set(['sapo_abisal','B_eco_vencido','tsp_eco_sombra','tsp_golemito']);
const R143_MOTA=new Set(['arpia_maligna3','lobo_nocturno1','B_golemhielo3','B_reina_arpia1','B_coloso_aeris1']);
// slimes y nube viva: Sergio los quiere como estaban (mismo tamaño y mismo movimiento de antes)
const R143_IGUAL=new Set(['slime_gema','nube_viva','tsp_slime','B_reyslime']);
const r143Mov=S=>R143_MOV[S.id]||S.movement;
// los que se veían diminutos crecen un poco (solo el dibujo: alcance, radio y sombra siguen igual)
function r143Scale(A){if(A.r143S)return A.r143S;const f=R143_OF.get(A.r143).fit,s=Math.min((A.fw*1.75-6)/f[0],(A.fh-6)/f[1]);return A.r143S=s*(R143_IGUAL.has(A.r143)?1:s<.3?1.7:s<.45?1.2:s<.5?1.1:1);}
function r143Atlas(id){const S=R143_OF.get(id),old=r143Legacy(S.originalArt);
 // This boss reflects the actual player appearance and must keep doing so.
 if(id==='B_reflejo_eclipse')return Object.assign({},old,{r143:id,r143Mirror:true,r143Old:old});
 let A=r143Get(R143_ATLASES,id);if(A)return A;
 A={img:mkCanvas(old.fw*20,old.fh*4),fw:old.fw,fh:old.fh,ax:old.ax,ay:old.ay,idx:R143_IDX,frames:R143_FR,combatWidth:old.combatWidth||old.fw,r143:id,r143Old:old,r143BaseReady:false,r143Tint:false};
 const g=A.img.getContext('2d'),c0=(old.idx.idle||0)*old.fw;for(let row=0;row<4;row++)for(let c=0;c<20;c++)g.drawImage(old.img,c0,row*old.fh,old.fw,old.fh,c*old.fw,row*old.fh,old.fw,old.fh);
 r143Put(R143_ATLASES,id,A,A.img.width*A.img.height*4,'atlases');
 const source=r143Source(S);source.promise.then(()=>r143BaseAtlas(A,source)).catch(()=>{});return A;}
function r143Pose(col){return col<8?['walk',col]:col<15?['atk',col-8]:col<19?['idle',col-15]:['hurt',0];}
// píxeles y medidas de cada pose (una vez): contorno, centro y pies
function r143Pix(S,source,pose,flip){const P=source.pix||(source.pix={}),k=pose+(flip?'f':'');if(P[k])return P[k];const N=S.cell,cv=mkCanvas(N,N),g=cv.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;if(flip){g.translate(N,0);g.scale(-1,1);}g.drawImage(source.image,pose*N,0,N,N,0,0,N,N);
 const D=new Uint32Array(g.getImageData(0,0,N,N).data.buffer);
 // motas de la pose vecina pegadas al borde del cuadro
 const vis=new Uint8Array(N*N);for(let i=0;i<N*N;i++)if(!vis[i]&&D[i]>>>24){const L=[i];vis[i]=1;let e=N;for(let j=0;j<L.length;j++){const q=L[j],x=q%N,y=q/N|0;e=Math.min(e,x,N-1-x);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const X=x+a,Y=y+b;if(X<0||Y<0||X>=N||Y>=N)continue;const r=Y*N+X;if(!vis[r]&&D[r]>>>24){vis[r]=1;L.push(r);}}}if(L.length<60&&(e<9||R143_MOTA.has(S.id+pose)))for(const q of L)D[q]=0;}
 let x0=N,x1=0,y0=N,y1=0,mx=0,n=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(D[y*N+x]>>>24>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;mx+=x;n++;}
 return P[k]={D,x0,x1,y0,y1,cx:n?mx/n:N/2,w:Math.max(1,x1-x0),h:Math.max(1,y1-y0)};}
const r143Sm=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x);};
// devuelve una función que avanza por trozos: r143Warp(...)(ms) -> lienzo terminado o null si aún falta
function r143Antes(S,source,dir,anim,f){const N=S.cell,side0=dir==='left'?-1:dir==='right'?1:0,at=anim==='atk'&&side0,B=r143Pix(S,source,at?4:{down:0,up:1,left:2,right:3}[dir]||0,!!at&&side0<0),D=B.D,out=new Uint32Array(N*N),k=anim==='walk'?f>>1:anim==='atk'?[0,0,1,1,2,2,3][f]:f,phase=[0,1,0,-1][k%4],attack=[-.35,1,.25,0][Math.min(k,3)];
 return()=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++){let dx=0,dy=0;const u=x/N,v=y/N,side=x<N/2?-1:1;if(anim==='walk'){dx=(u-.5)*phase*3;dy=Math.sin(u*5+k*Math.PI/2)*1.8*(v>.4?1:.3);}
  else if(anim==='atk'){const arm=Math.max(0,Math.abs(u-.5)-.15)*3*(v>.2&&v<.75?Math.sin((v-.2)/.55*Math.PI):0);dx=side0*attack*3+side*attack*arm*4+(u-.5)*attack*6;dy=(dir==='up'?-1:dir==='down'?1:0)*attack*2-attack*arm*4+(v-.7)*attack*3;}
  else if(anim==='hurt'){dx=Math.sin(v*8)*1.5;dy=1;}else if(k%2){dy=-Math.sin(u*Math.PI)*.7;dx=(u-.5)*.4;}
  const sx=Math.round(x-dx),sy=Math.round(y-dy);if(sx>=0&&sy>=0&&sx<N&&sy<N)out[y*N+x]=D[sy*N+sx];}
  const cv=mkCanvas(N,N);cv.oy=0;cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(out.buffer),N,N),0,0);return cv;};}
function r143Warp(S,source,dir,anim,f){if(R143_IGUAL.has(S.id))return r143Antes(S,source,dir,anim,f);const N=S.cell,mv=r143Mov(S),side=dir==='left'?-1:dir==='right'?1:0;let pose={down:0,up:1,left:2,right:3}[dir]||0,flip=false;
 const hit=anim==='atk'&&f>1&&f<6;if(hit&&(side||(dir==='down'&&mv!=='beast'&&mv!=='insect'&&mv!=='swim'&&!R143_LADO.has(S.id)))){pose=4;flip=side!==0&&(side<0)!==R143_IZQ.has(S.id);}
 const B=r143Pix(S,source,pose,flip),D=B.D,out=new Uint32Array(N*N),{cx,x0,y0,y1,w,h}=B,t=f*Math.PI/4,sn=Math.sin(t),cs=Math.cos(t),wk=anim==='walk';
 // ataque: carga hacia atrás, salto hacia delante y vuelta
 const atk=anim==='atk',lean=atk?[-3,-5,5,9,7,3,-1][f]:anim==='hurt'?-5:0,sq=atk?[.98,.95,1.02,1.05,1.03,1,.99][f]:anim==='hurt'?.97:1;
 const br=anim==='idle'?[0,.7,1.4,.7][f]:0,tt=anim==='idle'?f*Math.PI/2:t,amp=anim==='idle'?.45:1,quiet=anim==='hurt';
 const bob=wk?(mv==='float'||mv==='swim'?sn*3:mv==='wing'?-sn*3:mv==='hop'?-Math.max(0,sn)*9:-Math.abs(sn)*2):anim==='idle'&&(mv==='float'||mv==='swim'||mv==='wing')?Math.sin(tt)*2:0;
 const flap=(mv==='wing'||mv==='alado')?(wk?sn*.2:atk?[.2,.32,-.2,-.28,-.12,0,.1][f]:Math.sin(tt)*.08)*(mv==='alado'?.55:1):0,front=side>=0?1:-1;
 const F=S.fit,top=Math.max(0,132-F[1]-18),hh=Math.min(N,140)-top,X0=Math.max(0,x0-16),X1=Math.min(N,B.x1+17);let y=Math.max(top,y0-16),n=0;const Y1=Math.min(top+hh,y1+9);
 return ms=>{const t0=performance.now();for(;y<Y1;y++){if(ms&&(++n&3)===0&&performance.now()-t0>ms)return null;const v=(y-y0)/h;for(let x=X0;x<X1;x++){let sx=x,sy=y-bob;const u=(x-x0)/w,c=(x-cx)/w,ab=c<0?-c:c,sd=c<0?-1:1;
  // cuerpo entero: respirar, inclinarse y estirarse desde los pies
  sy=y1-(y1-sy)/(sq+br*.012*(v<.8?1:0));sx-=side?side*lean*(1-v*.75):0;if(!side&&lean){const z=1+lean*.007*(dir==='up'?-1:1);sx=cx+(sx-cx)/z;sy=y1-(y1-sy)/z;}
  if(!quiet){
  if(mv==='legs'||mv==='alado'||mv==='beast'){
   if(wk){const L=r143Sm(.6,.86,v);
    if(!side){const lift=Math.max(0,sd*sn)*7;sy+=lift*L*r143Sm(.02,.1,ab);sx-=sd*Math.max(0,sd*sn)*L;const a=r143Sm(.2,.36,ab)*r143Sm(.2,.42,v)*(1-L);sy-=sd*sn*3*a;sx-=sn*1.6*(1-v);}
    else if(mv==='beast'){const fr=side>0?u>.5:u<.5,p=t+(fr?0:Math.PI*.9),c0=fr?(side>0?.76:.24):(side>0?.3:.7),q=(u-c0)*side,z=q>0?1:-1;sx-=side*Math.sin(p)*z*5.5*L*r143Sm(0,.15,z*q);sy+=Math.max(0,Math.cos(p)*z)*5*L*r143Sm(0,.15,z*q);sy-=(u-.5)*side*Math.sin(t*2)*2.4*(1-L);}
    else{const z=c*side>0?1:-1;sx-=side*sn*z*5*L*r143Sm(0,.24,ab);sy+=Math.max(0,cs*z)*5*L*r143Sm(.02,.2,ab);sx-=side*sn*2.2*r143Sm(.3,.5,v)*(1-L)*(c*side>0?1:-.6);}}
   if(mv==='beast'&&side){const T=r143Sm(.72,1,side>0?1-u:u);sy-=Math.sin(tt+1)*4*T*amp;}}
  else if(mv==='toga'||mv==='float'){const H=r143Sm(.5,1,v);sx-=(Math.sin(tt+v*7+c*3)*(wk?3.2:1.8))*H;sy-=wk&&mv==='toga'?Math.max(0,Math.sin(t+c*7))*-3*r143Sm(.82,1,v):0;const a=r143Sm(.24,.42,ab)*(1-H);sy-=Math.sin(tt+(sd>0?0:mv==='toga'?Math.PI:.8))*2*a*amp;if(wk&&mv==='toga')sx-=(side?0:sn*2)*(1-v);if(side&&wk)sx+=side*3*H;}
  else if(mv==='insect'){const L=r143Sm(.42,.8,v)+r143Sm(.3,.46,ab)*.5,p=tt+u*(side?15:19);if(wk){sx-=Math.sin(p)*(side?side*4:2)*Math.min(1,L);sy+=Math.max(0,Math.cos(p))*5*Math.min(1,L);}sy-=Math.sin(tt*2)*1.2*(1-Math.min(1,L));}
  else if(mv==='swim'){sx-=Math.sin(tt+v*5.5)*3.2*amp*(side?.5:1)*r143Sm(0,.3,v);sy-=Math.sin(tt+u*6)*2.6*amp;}
  else if(mv==='hop'&&wk){const z=1+(sn<0?-.05:.05)*Math.abs(sn);sy=y1-(y1-sy)/z;sx=cx+(sx-cx)*z;}
  if(flap){const W=r143Sm(.13,.24,side?0:ab)*(1-r143Sm(.75,.95,v));if(!side){const px=cx+sd*w*.12,py=y0+h*.38,dx=sx-px,dy=sy-py,a=flap*W*sd,ca=Math.cos(a),sa=Math.sin(a);sx=px+dx*ca-dy*sa;sy=py+dx*sa+dy*ca;}else{const Q=r143Sm(.45,.8,side>0?1-u:u)*(1-r143Sm(.7,.95,v));sy+=flap*26*Q;}}
  }
  sx=Math.round(sx);sy=Math.round(sy);if(sx<0||sy<0||sx>=N||sy>=N)continue;out[y*N+x]=D[sy*N+sx];}}
 const cv=mkCanvas(N,hh);cv.oy=top;cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(out.buffer),N,N),0,-top);return cv;};}
const r143Key=(A,col,row)=>A.r143+':'+col+':'+row+(A.r143Tint?':soul':'');
const r143Job=(A,col,row,source)=>{const P=r143Pose(col);return r143Warp(R143_OF.get(A.r143),source,['down','left','right','up'][row]||'down',P[0],P[1]);};
function r143Make(A,col,row,source,ya){const c=ya||r143Job(A,col,row,source)(0);
 if(A.r143Tint){const g=c.getContext('2d');g.globalCompositeOperation='source-atop';g.fillStyle='rgba(35,110,220,.48)';g.fillRect(0,0,c.width,c.height);}
 r143Native(A,col,row,c);return r143Put(R143_FRAMES,r143Key(A,col,row),c,c.width*c.height*4,'frames');}
// 8.32 · Con muchos tipos a la vez el teléfono no llegaba a preparar los cuadros y se veían quietos «como un PNG» (10 tipos: 72 %
// quietos a los 30 s). Ahora los calcula otro hilo (Worker) con las mismas funciones; si no hay, se sigue haciendo aquí a ratos.
const R143_Q=new Map(),R143_Q2=new Map(),R143_ORD=[0,4,2,6,1,3,5,7];let r143Busy=0;   // Q: lo que se está viendo; Q2: lo que se adelanta
const R143_W={w:null,st:0,ids:[],step:{},wait:new Map()};
function r143Worker(){const W=R143_W;if(W.st)return W.st>0;try{
 const set=(n,x)=>'const '+n+'=new Set('+JSON.stringify([...x])+');',src=set('R143_IGUAL',R143_IGUAL)+set('R143_IZQ',R143_IZQ)+set('R143_LADO',R143_LADO)+'const R143_MOV='+JSON.stringify(R143_MOV)+',r143Mov='+r143Mov+',r143Sm='+r143Sm+',SRC={};'
  +'const r143Pix=(S,source,pose,flip)=>source.pix[pose+(flip?"f":"")];const mkCanvas=(w,h)=>({width:w,height:h,getContext(){const c=this;return{putImageData(im,x,y){c.D=new Uint32Array(im.data.buffer);c.N=im.width;c.py=-y}}}});'+r143Antes+';'+r143Warp+';'
  +'onmessage=e=>{const m=e.data;if(m.del){delete SRC[m.del];return}if(m.pix){SRC[m.id]={S:m.S,pix:m.pix};return}const q=SRC[m.id],c=q&&r143Warp(q.S,q,m.dir,m.anim,m.f)(0);if(!c){postMessage({k:m.k});return}'
  +'const D=c.D,N=c.N;let x0=N,x1=-1,y0=N,y1=-1;for(let y=c.py;y<c.py+c.height&&y<N;y++)for(let x=0;x<N;x++)if(D[y*N+x]>>>24){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(x1<0){x0=y0=x1=y1=0}'
  +'const w=x1-x0+1,h=y1-y0+1,o=new Uint32Array(w*h);for(let y=0;y<h;y++)o.set(D.subarray((y0+y)*N+x0,(y0+y)*N+x0+w),y*w);postMessage({k:m.k,ox:x0,oy:y0,w,h,b:o.buffer},[o.buffer])}';
 const w=W.w=new Worker(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));W.st=1;
 w.onmessage=e=>{const m=e.data,j=W.wait.get(m.k);W.wait.delete(m.k);if(j&&m.b&&!R143_FRAMES.has(m.k)){const c=mkCanvas(m.w,m.h);c.ox=m.ox;c.oy=m.oy;c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(m.b),m.w,m.h),0,0);r143Make(j[0],j[1],j[2],null,c);}r143Kick();};
 w.onerror=e=>{if(e&&e.preventDefault)e.preventDefault();W.st=-1;for(const[k,j]of W.wait)R143_Q.set(k,j);W.wait.clear();r143Kick();};
}catch(x){W.st=-1;}return W.st>0;}
// manda al otro hilo los píxeles de las poses (una por turno, para no dar tirones); true cuando ya las tiene
function r143Send(S,source){const W=R143_W,i=W.ids.indexOf(S.id);if(i>=0){if(i<W.ids.length-1){W.ids.splice(i,1);W.ids.push(S.id);}return true;}
 const n=W.step[S.id]|0;if(n<6){r143Pix(S,source,n<5?n:4,n===5);W.step[S.id]=n+1;return false;}
 const pix={};for(const k of['0','1','2','3','4','4f'])pix[k]=source.pix&&source.pix[k]||r143Pix(S,source,+k[0],k==='4f');
 W.w.postMessage({id:S.id,S:{id:S.id,cell:S.cell,fit:S.fit,movement:S.movement},pix});W.ids.push(S.id);W.step[S.id]=0;if(W.ids.length>16)W.w.postMessage({del:W.ids.shift()});return true;}
let r143Cur=null;
function r143Work(){r143Busy=0;
 if(r143Worker()){while(R143_W.wait.size<6){const Q=R143_Q.size?R143_Q:R143_Q2,e=Q.entries().next().value;if(!e)return;const k=e[0],[A,col,row]=e[1],S=R143_OF.get(A.r143),source=r143Source(S);
   if(R143_FRAMES.has(k)){Q.delete(k);continue;}if(!source.ready){Q.delete(k);continue;}
   let ok;try{ok=r143Send(S,source);}catch(x){R143_W.st=-1;break;}if(!ok)break;
   Q.delete(k);const P=r143Pose(col);R143_W.wait.set(k,e[1]);R143_W.w.postMessage({k,id:S.id,dir:['down','left','right','up'][row]||'down',anim:P[0],f:P[1]});}
  if(R143_W.wait.size<6)r143Kick();return;}
 if(!r143Cur){const Q=R143_Q.size?R143_Q:R143_Q2,e=Q.entries().next().value;if(!e)return;Q.delete(e[0]);const[A,col,row]=e[1],source=r143Source(R143_OF.get(A.r143));if(source.ready&&!R143_FRAMES.has(e[0]))r143Cur={A,col,row,source,job:r143Job(A,col,row,source)};}
 if(r143Cur){const J=r143Cur;try{const c=J.job(3);if(c){r143Cur=null;r143Make(J.A,J.col,J.row,J.source,c);}}catch(x){r143Cur=null;errOnce('r143 '+J.A.r143,x);}}r143Kick();}
function r143Kick(){if(!r143Busy&&(r143Cur||R143_Q.size||R143_Q2.size)&&R143_W.wait.size<6){r143Busy=1;setTimeout(r143Work,R143_W.st>0?4:12);}}
function r143Want(A,col,row,luego){const k=r143Key(A,col,row);if(R143_FRAMES.has(k)||R143_Q.has(k)||R143_W.wait.has(k))return;if(luego){if(R143_Q2.has(k))return;R143_Q2.set(k,[A,col,row]);}else{R143_Q2.delete(k);R143_Q.set(k,[A,col,row]);}r143Kick();}
function r143Cell(A,col,row,sourceOverride){if(A.r143Mirror)return null;const source=sourceOverride||r143Source(R143_OF.get(A.r143));if(!source.ready)return null;
 const c=r143Get(R143_FRAMES,r143Key(A,col,row));if(c){r143Native(A,col,row,c);return c;}
 if(col===15)return r143Make(A,col,row,source);
 // falta: se pide la animación entera de esa dirección y mientras se dibuja el último cuadro listo (o el reposo)
 const a=col<8?0:col<15?8:col<19?15:19,b=a===0?8:a===8?15:a===15?19:20;const n=b-a;if(n>1){r143Want(A,col,row);for(const i of R143_ORD)if(i<n)r143Want(A,a+i,row);if(a!==8)for(let j=1;j<n;j++){const v=r143Get(R143_FRAMES,r143Key(A,a+(col-a-j+n)%n,row));if(v)return v;}}else r143Want(A,col,row);return r143Get(R143_FRAMES,r143Key(A,15,row))||r143Make(A,15,row,source);}
// dibuja el cuadro donde iría la celda (x, y, w, h); k = tamaño en pantalla de un píxel de la lámina
function r143Draw(c,A,F,x,y,w,h){const q=w/A.fw,k=r143Scale(A)*q,p=c===ctx?nitEsc():1;c.save();c.imageSmoothingEnabled=k*p<.95&&!R143_IGUAL.has(A.r143);c.drawImage(F,x+A.ax*q-(72-(F.ox||0))*k,y+A.ay*q-(132-F.oy)*k,F.width*k,F.height*k);c.restore();}
function r143Native(A,col,row,frame){const done=A.r143NativeDone||(A.r143NativeDone=new Set()),key=col+':'+row;if(done.has(key))return;const g=A.img.getContext('2d'),x=col*A.fw,y=row*A.fh;g.save();g.beginPath();g.rect(x,y,A.fw,A.fh);g.clip();g.clearRect(x,y,A.fw,A.fh);r143Draw(g,A,frame,x,y,A.fw,A.fh);g.restore();done.add(key);}
function r143BaseAtlas(A,source){if(A.r143BaseReady||A.r143Mirror)return;for(let row=0;row<4;row++){const c=r143Cell(A,15,row,source);if(c)for(let col=0;col<20;col++){A.r143NativeDone?.delete(col+':'+row);r143Native(A,col,row,c);A.r143NativeDone.delete(col+':'+row);}}A.r143BaseReady=true;}
{const prev=mobAtlasFor;r143Legacy=prev;mobAtlasFor=function(art){return art?.r143&&R143_OF.has(art.r143)?r143Atlas(art.r143):prev.apply(this,arguments);};}
{const prev=atlasBlit;atlasBlit=function(c,A,col,row,x,y,w,h){if(!A?.r143)return prev.apply(this,arguments);if(A.r143Mirror)return prev.call(this,c,A.r143Old,col,row,x,y,w,h);const frame=r143Cell(A,col,row);if(frame){r143Draw(c,A,frame,x,y,w,h);return;}c.drawImage(A.img,col*A.fw,row*A.fh,A.fw,A.fh,x,y,w,h);};}
{const prev=soulAtlas;soulAtlas=function(D){const A=mobAtlasFor(D.art);if(A.r143&&!A.r143Mirror){const source=r143Source(R143_OF.get(A.r143));if(source.ready)r143BaseAtlas(A,source);}const B=prev.apply(this,arguments);if(A.r143){B.r143=A.r143;B.r143Tint=true;B.r143Mirror=A.r143Mirror;B.r143Old=A.r143Old;}return B;};}
function r143PortraitLayout(A,w,h){const margin=Math.max(1,Math.min(w,h)*.04),S=R143_OF.get(A.r143);let vw=A.fw,vh=A.fh;if(!A.r143Mirror){const scale=r143Scale(A);vw=S.fit[0]*scale;vh=S.fit[1]*scale;}const s=Math.min((w-margin*2)/vw,(h-margin*2)/vh);return{s,x:w/2-A.ax*s,y:h-margin-A.ay*s};}
const R143_PORT=new Map();
{const prev=renderBestiary;renderBestiary=function(B){const r=prev.apply(this,arguments),pending=[];const one=cv=>{const id=cv.dataset.bc||bSel,S=R143_OF.get(id);if(!S)return;const known=(G.P.best?.[id]||0)||(S.boss&&G.P.bossKills?.[id.slice(2)]),key=id+(known?'':':?')+':'+cv.width+'x'+cv.height,done=R143_PORT.get(key);
 /* 6.13: retrato definitivo guardado (antes se repintaban todos en cada toque de la lista) */if(done){const g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);g.drawImage(done,0,0);return;}
 const A=r143Atlas(id);const paint=source=>{if(!cv.isConnected)return;const g=cv.getContext('2d'),L=r143PortraitLayout(A,cv.width,cv.height);g.imageSmoothingEnabled=false;g.clearRect(0,0,cv.width,cv.height);g.filter=known?'none':'brightness(0)';const frame=!A.r143Mirror&&source?.ready?r143Cell(A,A.idx.idle||0,0,source):null;if(frame)r143Draw(g,A,frame,L.x,L.y,A.fw*L.s,A.fh*L.s);else atlasBlit(g,A,A.idx.idle||0,0,L.x,L.y,A.fw*L.s,A.fh*L.s);g.filter='none';
  if(frame||A.r143Mirror){const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;c.getContext('2d').drawImage(cv,0,0);R143_PORT.set(key,c);}};paint();if(!A.r143Mirror)pending.push(r143Source(S).promise.then(paint).catch(()=>{}));};
 /* 6.13: por trozos; r143Ready sigue esperando a que estén todos */const cvs=[...B.querySelectorAll('[data-bc],#bBig')].filter(cv=>R143_OF.has(cv.dataset.bc||bSel));B.r143Ready=bestChunk(cvs,one).then(()=>Promise.all(pending));return r;};}

// 8 cuadros de caminata en lugar de 4: pasan más rápido para que los pies sigan el paso (igual que PX3)
hookAfter('updateMob',(r,m,dt)=>{const A=m&&m.atlas;if(!A||!A.r143||A.frames!==R143_FR)return;
 // cerca del jugador: se preparan los cuadros de ataque de esa dirección para que el primer golpe ya se vea entero
 const P=G.P;if(P&&!m.dying&&Math.abs(m.x-P.x)<110&&Math.abs(m.y-P.y)<110){const row={down:0,left:1,right:2,up:3}[m.dir]||0,W=A.r143Atk||(A.r143Atk=[0,0,0,0]);if(G.t-W[row]>6||!W[row]){W[row]=G.t||1;for(let c=8;c<15;c++)r143Want(A,c,row,1);}}
 if(m.anim==='walk')m.at+=dt*(R143_IGUAL.has(m.atlas.r143)?1:m.boss?.3:.6);});
// al aparecer un enemigo se preparan sus cuadros en ratos libres
hookAfter('spawnMob',e=>{const A=e&&e.atlas;if(!A||!A.r143||A.r143Mirror||A.r143Warm)return;A.r143Warm=1;r143Source(R143_OF.get(A.r143)).promise.then(()=>{for(const c of[...R143_ORD,15,17,16,18])for(const row of[0,1,2,3])r143Want(A,c,row,1);}).catch(()=>{});});
