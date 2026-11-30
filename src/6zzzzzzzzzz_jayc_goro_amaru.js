// Temporary overlay of the existing player body, with a monster-only fruit bonus.
const GORO_AMARU={level:680,seconds:10,recharge:45,mana:30,bonus:1.12};
const goroAmaruReady=p=>p?.fruit==='goro'&&p.lv>=GORO_AMARU.level&&df683Ready(p)&&!pvpActive();
const goroAmaruActive=p=>goroAmaruReady(p)&&p._goroMap===G.map&&p._goroUntil>G.t;
const GORO_AMARU_DESC=L2('Amaru al nivel 680: +12 % de daño de Goro Goro contra monstruos durante 10 s. Cuesta 30 de maná y recarga en 45 s.',
 'Amaru at level 680: +12% Goro Goro damage against monsters for 10 s. Costs 30 mana, 45 s cooldown.');
DFR.goro.desc+=' '+GORO_AMARU_DESC;
ITEMS.df683_goro.d+=' '+GORO_AMARU_DESC;
function goroAmaruActivate(){
 const p=G.P,d=GORO_AMARU;
 if(G.paused||G.fading||CINE.on||!goroAmaruReady(p)||p._goroCooldown>G.t)return false;
 if(p.mp<d.mana){toast(L2('Necesitas 30 de maná.','You need 30 mana.'),'warn');return false;}
 p.mp-=d.mana;p._goroCooldown=G.t+d.recharge;p._goroUntil=G.t+d.seconds;p._goroMap=G.map;
 setAnim(p,'cast');addFx({type:'skyjLightning',x:p.x,y:p.y,r:40,art:2,dur:.65,col:'#abf3ff'});
 sfx('cast');uiDirty.hud=true;return true;
}
hookAfter('dfClearNewEffects',(_,p)=>{if(p){p._goroUntil=0;p._goroMap=null;}});
hookAfter('setMap',(_,map)=>{
 const p=G.P;
 if(p?._goroMap&&map!==p._goroMap){p._goroMap=null;p._goroUntil=0;}
});
hookAround('drawEnt',(next,e,cx,cy)=>{
 if(e!==G.P||!goroAmaruActive(e)||!SKYJ_IMAGES.amaru)return next(e,cx,cy);
 const atlas=e.atlas,anim=e.anim,af=e.af,atlP=e._atlP;
 e.atlas=skyjActorAtlas('amaru');e._atlP=false;
 if(e.atlas.idx[anim]===undefined)e.anim='idle';
 if(e.anim==='cast')e.af=Math.min(1,af|0);
 try{return next(e,cx,cy);}finally{Object.assign(e,{atlas,anim,af,_atlP:atlP});}
});
let goroAmaruButton=null;
V33_TICKS.push(()=>{
 const p=G.P;
 if(p?._goroUntil&&(!goroAmaruReady(p)||p._goroUntil<=G.t)){p._goroUntil=0;p._goroMap=null;}
 if(p?.fruit!=='goro'){if(goroAmaruButton)goroAmaruButton.hidden=true;return;}
 if(!goroAmaruButton){
  const bar=document.getElementById('hotbar');if(!bar)return;
  const b=document.createElement('button');b.type='button';b.className='hb';b.id='hbGoroAmaru';
  b.title=GORO_AMARU_DESC;b.setAttribute('aria-label','Amaru');
  b.style.cssText='background:linear-gradient(#244e75,#102b50);color:#d9f8ff;font-weight:bold';
  b.onclick=goroAmaruActivate;bar.append(b);goroAmaruButton=b;
 }
 goroAmaruButton.hidden=false;
 goroAmaruButton.disabled=!goroAmaruReady(p)||p._goroCooldown>G.t;
 const n=goroAmaruActive(p)?Math.ceil(p._goroUntil-G.t):Math.max(0,Math.ceil((p._goroCooldown||0)-G.t));
 const label=p.lv<GORO_AMARU.level?'680':n?n+'s':'⚡';
 if(goroAmaruButton.textContent!==label)goroAmaruButton.textContent=label;
});
hookAround('dfTabHow',(next,k)=>{
 const r=next(k);
 return k==='goro'&&r?{...r,extra:[r.extra,GORO_AMARU_DESC].filter(Boolean).join(' ')}:r;
});

const ENEL_CLOUD=pal(['#223d68','#345f88','#6596bc','#a5daf6','#e4f8ff']);
const ENEL_ORANGE=pal(['#4c270f','#8d4514','#c66e22','#e69735','#ffd478']);
const ENEL_TEAL=pal(['#182d3a','#274754','#3a6370','#57818a','#82a6ad']);
const ENEL_SASH=pal(['#100e38','#201752','#34246f','#503a9b','#7660c3']);

fitKind('back','enel_drums',(p,A,s)=>{
 const radius=3,top=Math.max(radius+1,Math.round(A.headTop)-1),bottom=Math.round(A.shY)+1;
 const center=A.cx+(A.side?-A.d*5:0);
 const span=Math.max(7,Math.round(A.tw*.60)+3);
 const points=A.side?[[center-A.d*3,top],[center+A.d*3,top+1],[center-A.d*4,bottom],[center+A.d*2,bottom-2]]:
  [[center-span-1,top],[center+span+1,top],[center-span-2,bottom],[center+span+2,bottom]];
 const [tl,tr,bl,br]=points;
 const hoop=ENEL_TEAL;
 for(const [from,to] of [[tl,tr],[tl,bl],[tr,br],[bl,br]]){
  p.line(...from,...to,hoop[0]);p.line(from[0],from[1]-1,to[0],to[1]-1,hoop[3]);
 }
 p.line(A.cx,Math.round(A.shY+4),bl[0],bl[1],s.m[1]);
 p.line(A.cx,Math.round(A.shY+4),br[0],br[1],s.m[1]);
 for(const [x,y] of points){
  p.ell(x,y+1,radius,radius,s.m[0]);p.ell(x,y,radius,radius,s.m[2]);p.ell(x,y,2.3,2.3,s.m[4]);
  // Three comma-shaped marks on the visible drum face.
  p.set(x,y-1,s.s[1]);p.set(x+1,y-1,s.s[1]);p.set(x+1,y+1,s.s[1]);
  p.set(x+1,y+2,s.s[1]);p.set(x-1,y+1,s.s[1]);p.set(x-2,y+1,s.s[1]);
 }
},{float:true});

fitKind('legs','enel_breeches',(p,A,s)=>{
 const start=Math.round(A.legTop),end=Math.round(A.base)-3;
 const hip=Math.max(3,Math.round(A.tw*.48)),cx=Math.round(A.cx),side=A.side;
 for(let y=start;y<end;y++){
  const u=(y-start)/Math.max(1,end-start-1);
  const flare=side?Math.round(u<.8):Math.round(Math.sin(u*Math.PI)*3);
  const left=cx-hip-flare+(side?A.d:0),right=cx+hip+flare-(side?0:1);
  for(let x=left;x<=right;x++){
   if(!side&&u>.68&&x===cx)continue;
   const band=(y-start+1)%(Math.max(4,Math.round((end-start)*.53)))<=1;
   const stripe=(x-left+(y-start)*2)%5;
   const edge=x===left||x===right;
   const color=band?(stripe===2?s.m[4]:s.s[0]):s.m[edge?1:stripe===0?1:stripe===1?4:2];
   p.set(x,y,color);
  }
  const flap=Math.max(0,Math.round((1-u)*hip));
  if(y===start){p.hl(left,y,right-left+1,ENEL_SASH[3]);continue;}
  if(A.up){p.hl(left,y,Math.max(1,flap+1),ENEL_TEAL[2]);p.hl(right-flap,y,flap+1,ENEL_TEAL[3]);}
  else{
   const overlap=Math.min(right-left+1,flap+2);
   p.hl(left,y,overlap,ENEL_TEAL[2]);p.hl(right-overlap+1,y,overlap,ENEL_TEAL[3]);
   p.set(left+overlap-1,y,ENEL_TEAL[1]);p.set(right-overlap+1,y,ENEL_TEAL[1]);
  }
 }
 p.hl(cx-hip,start,hip*2,ENEL_SASH[4]);
 const knot=cx+(side?A.d*hip:-hip);
 p.rect(knot-1,start-1,3,3,ENEL_SASH[2]);
 p.line(knot,start+1,knot-(side?A.d:1),Math.min(end,A.base-3),ENEL_SASH[3]);
});
fitKind('feet','enel_anklets',(p,A,s)=>{
 const y=Math.round(A.base)-4,cx=Math.round(A.cx),hip=Math.max(2,Math.round(A.tw*.35));
 for(const x of A.side?[cx-1]:[cx-hip,cx+hip]){
  p.hl(x-1,y,3,s.s[2]);p.hl(x-1,y+1,3,s.s[4]);p.set(x-1,y+2,s.s[3]);
 }
},{skin:true});
function skyjCosmeticFit(id,slot,k,m,s,opts={}){
 const old='c_skyj_'+id+'_'+slot;
 const spec=()=>({k,m,s,cover:slot==='head'?'hat':undefined,...opts});
 if(COSM[old]){
  COSM[old].vis=spec;
  if(opts.label){COSM[old].n=opts.label;ITEMS['cosi_'+old].n=opts.label;}
  return;
 }
 const n=opts.label,source=BOSSES[skyjBoss(id)].n,item='cosi_'+old;
 cosm(old,n,slot,spec,{src:'Skypiea · '+source});
 it(item,{n,t:'cos',cos:old,price:31000,rar:4,icon:['hanger']});
 SKYJ_SOURCES.set(old,skyjLoot(id,item,.16,9));
}
skyjCosmeticFit('enel','head','of_headwrap',SY.blanco,SY.crema);
skyjCosmeticFit('enel','body','warpaint',SY.crema,SY.oro,{nopaint:true,cuff:SY.oro,l:[SY.oro[4],SY.oro[3]]});
skyjCosmeticFit('enel','legs','enel_breeches',ENEL_ORANGE,SY.marino);
skyjCosmeticFit('enel','back','enel_drums',SY.oro,SY.negro,{label:L2('Tambores dorados de Enel','Enel’s golden drums')});
skyjCosmeticFit('enelFinal','head','of_headwrap',ENEL_CLOUD,SY.blanco);
skyjCosmeticFit('enelFinal','body','warpaint',ENEL_CLOUD,SY.celeste);
skyjCosmeticFit('enelFinal','legs','enel_breeches',ENEL_CLOUD,SY.marino);
for(const id of ['enel','enelFinal'])skyjCosmeticFit(id,'feet','enel_anklets',SY.crema,id==='enel'?SY.oro:ENEL_CLOUD,{label:id==='enel'?L2('Tobilleras doradas de Enel','Enel’s golden anklets'):L2('Tobilleras de Amaru','Amaru anklets')});
skyjCosmeticFit('enelFinal','back','enel_drums',ENEL_CLOUD,SY.blanco,{label:L2('Tambores de Amaru','Amaru drums')});
for(const [id,es,en,m,s] of [
 ['bellamy','Botas de resorte de Bellamy','Bellamy’s spring boots',SY.marino,SY.oro],
 ['shura','Botas del jinete del cielo','Sky Rider’s boots',SY.crema,SY.rojo],
 ['ohm','Botas de la prueba del hierro','Iron Trial boots',SY.gris,SY.blanco],
 ['wyper','Sandalias de Wyper','Wyper’s sandals',SY.crema,SY.verde]
])skyjCosmeticFit(id,'feet',id==='wyper'?'sandals':'boots',m,s,{label:L2(es,en)});
for(const [boss,es,en] of [
 ['enel',['Pañuelo blanco de Enel','Torso de Enel','Bombachos de Enel'],['Enel’s white headwrap','Enel’s top','Enel’s billowing trousers']],
 ['enelFinal',['Pañuelo de Amaru','Torso de Amaru','Bombachos de Amaru'],['Amaru’s headwrap','Amaru’s top','Amaru’s billowing trousers']]
])for(const [i,slot] of ['head','body','legs'].entries()){
 const id='c_skyj_'+boss+'_'+slot,n=L2(es[i],en[i]);
 COSM[id].n=n;ITEMS['cosi_'+id].n=n;
}
function skyjStrikeDamage(m,key,weight,p){
 const red=dmgRedP(p.S.def,m.lv);
 // Leave a chance to recover after a telegraph even at entry-level gear.
 const fraction=key==='raigo'?.67:m.mid===skyjBoss('enelFinal')?.56:.50;
 return Math.min(m.atk*weight,p.S.maxhp*fraction/(red*1.1));
}
