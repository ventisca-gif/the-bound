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
fitKind('back','enel_drums',(p,A,s)=>{
 const yy=Math.round(A.shY+3),span=Math.round(A.tw*.48)+2;
 const offsets=A.side?[-A.d*(span+1)]:[-span,span];
 for(const shift of offsets){
  const x=Math.round(A.cx+shift);
  p.line(A.cx,yy+4,x,yy,s.m[1]);
  p.ell(x,yy,3,3,s.m[1]);p.ell(x,yy,2,2,s.m[4]);
  p.set(x,yy,s.s[1]);
 }
});
function skyjCosmeticFit(id,slot,k,m,s,opts={}){
 const old='c_skyj_'+id+'_'+slot;
 const spec=()=>({k,m,s,cover:slot==='head'?'hat':undefined,...opts});
 if(COSM[old]){COSM[old].vis=spec;return;}
 const n=opts.label,source=BOSSES[skyjBoss(id)].n,item='cosi_'+old;
 cosm(old,n,slot,spec,{src:'Skypiea · '+source});
 it(item,{n,t:'cos',cos:old,price:31000,rar:4,icon:['hanger']});
 SKYJ_SOURCES.set(old,skyjLoot(id,item,.16,9));
}
skyjCosmeticFit('enel','head','of_headwrap',SY.blanco,SY.crema);
skyjCosmeticFit('enel','body','warpaint',SY.crema,SY.oro,{nopaint:true});
skyjCosmeticFit('enel','legs','baggy',ENEL_ORANGE,SY.marino);
skyjCosmeticFit('enel','back','enel_drums',SY.oro,SY.negro,{label:L2('Tambores dorados de Enel','Enel’s golden drums')});
skyjCosmeticFit('enelFinal','head','of_headwrap',ENEL_CLOUD,SY.blanco);
skyjCosmeticFit('enelFinal','body','warpaint',ENEL_CLOUD,SY.celeste);
skyjCosmeticFit('enelFinal','legs','baggy',SY.marino,ENEL_CLOUD);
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
