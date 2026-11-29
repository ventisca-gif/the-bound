// Art for companion and Logia techniques. Damage continues through the existing combat systems.
const AL_FRUIT_VFX={},AL_FRUIT_CELL=144;
for(const [key,src] of Object.entries(AL_FRUIT_IMAGES))a47Load(src,im=>{AL_FRUIT_VFX[key]=im;});
function alFruitVfx(c,key,row,frame,x,y,w,h,alpha=1){
 const img=AL_FRUIT_VFX[key],d=AL_FRUIT_CELL;
 if(!img)return false;
 c.save();try{
  c.globalAlpha*=alpha;c.imageSmoothingEnabled=false;
  c.drawImage(img,frame*d,row*d,d,d,x-w/2,y-h/2,w,h);
 }finally{c.restore();}
 return true;
}
function alGeneratedFlower(f,cx,cy){
 const p=clamp(f.t/f.dur,0,1),frame=Math.min(3,Math.floor(p*4)),fold=f.tech===3;
 const t=clamp(f.t/f.delay,0,1);
 const x=(fold?f.x:lerp(f.x,f.endX,t))-cx,y=(fold?f.y:lerp(f.y,f.endY,t))-cy;
 const w=[62,78,101,80][f.tech];
 ctx.save();
 try{
  ctx.translate(x,y);if(f.tech===2&&Math.cos(f.angle)<0)ctx.scale(-1,1);
  return alFruitVfx(ctx,'hana',f.tech,frame,0,0,w,w*.86,clamp((1-p)*3,0,1));
 }finally{ctx.restore();}
}
hookAround('df683Sprite',(next,c,id,frame,x,y,w,h,alpha,phase)=>{
 const d=DF683_IDS[id],row=d?.row;
 if(d?.kind==='suna'&&alFruitVfx(c,'sand',[0,1,2,3][row],clamp(frame|0,0,3),x,y,w,h,alpha))return true;
 return next(c,id,frame,x,y,w,h,alpha,phase);
});
const AL_SAND_MOVES=['al_spada','al_sables','al_girasole'];
for(const id of ['croc','croc2','croc3'])BOSSES[AL_ENEMY(id)].moves=[
 ...AL_SAND_MOVES,...(id==='croc3'?['al_hook']:[])
];
FAR.push(...AL_SAND_MOVES);NEAR.push(...AL_SAND_MOVES);
function alCrocSand(m,move){
 const run=AL_RUN.active,p=G.P;
 if(!AL_SAND_MOVES.includes(move)||run?.boss!==m||!m.mid.startsWith(AL_ENEMY('croc')))return false;
 const ang=Math.atan2(p.y-m.y,p.x-m.x);
 const [dur,weight]=move==='al_spada'?[.74,1.44]:move==='al_sables'?[.96,1.24]:[1.09,1.38];
 mobFace(m,p.x-m.x,p.y-m.y);setAnim(m,'atk');m.busyT=dur+.32;m.alStrikeAt=G.t+dur;
 const live=()=>AL_RUN.active===run&&run.boss===m&&!m.remove&&!m.dying&&G.map===run.map;
 const damage=scale=>hurtPlayer(m.atk*weight*scale,{type:'mob',mid:m.mid,boss:true,lv:m.lv,name:m.name,sand:true,slow:move==='al_girasole'?1.8:0});
 if(move==='al_spada'){
  const x=m.x,y=m.y,length=148,width=31;
  df683Effect('suna_spada',x,y,width,dur+.25,{mode:'line',angle:ang,length,delay:dur},false);
  telegraph({shape:'line',x,y,ang,len:length,w:width,dur,col:'#ecd18d66',cb:()=>{
   if(!live())return;
   const dx=p.x-x,dy=p.y-y,along=dx*Math.cos(ang)+dy*Math.sin(ang);
   const lateral=dy*Math.cos(ang)-dx*Math.sin(ang);
   if(along>=0&&along<=length&&Math.abs(lateral)<=width/2)damage(1);
  }});
 }else{
  const x=p.x,y=p.y,r=move==='al_sables'?49:59;
  const id=move==='al_sables'?'suna_sables':'suna_girasole';
  df683Effect(id,x,y,r,dur+.54,{mode:'area',delay:dur},false);
  const warn=(time,scale)=>telegraph({shape:'circle',x,y,r,dur:time,col:'#ecd18d55',cb:()=>{
   if(live()&&((p.x-x)**2+((p.y-y)/.6)**2)<=r*r)damage(scale);
  }});
  warn(dur,move==='al_sables'?.72:1);
  if(move==='al_sables'){warn(dur+.42,.46);m.busyT+=.42;}
 }
 sfx('cast');return true;
}
hookAround('bossMove',(next,m,move)=>alCrocSand(m,move)?undefined:next(m,move));

const SUNA_LOGIA_CHANCE=.20;
function alSunaLogia(P,src){
 return !!(P?.fruit==='suna'&&src?.dfPhysical&&!src.burn&&!src.poison&&!src.sand&&!src.cold&&!src.pvp&&!src.haki
  &&P.ifr<=0&&!G.paused&&df683Ready(P));
}
hookAround('hurtPlayer',(next,base,src)=>{
 const p=G.P;
 if(base>0&&alSunaLogia(p,src)&&Math.random()<SUNA_LOGIA_CHANCE){
  df683Effect('suna_girasole',p.x,p.y,21,.35,{mode:'area'});
  floatText(p.x,p.y-38,L2('LOGIA · ARENA','LOGIA · SAND'),'#ecd28f');
  return;
 }
 return next(base,src);
});
const AL_SUNA_DESC=L2('Logia de arena: 20 % de probabilidad de dispersarse frente a golpes físicos elegibles en tierra. No evita ataques elementales, Haki ni PvP.',
 'Sand Logia: a 20% chance to evade eligible physical hits on dry land. It does not evade elemental attacks, Haki or PvP.');
DFR.suna.desc+=' '+AL_SUNA_DESC;ITEMS.df683_suna.d+=' '+AL_SUNA_DESC;
hookAround('dfTabHow',(next,kind)=>{
 const info=next(kind);
 if(kind!=='suna'||!info)return info;
 return {...info,where:info.where+' '+L2('También la puede soltar Crocodile en la tumba real.','Crocodile can also drop it in the royal tomb.'),
 chance:info.chance+' '+L2('Crocodile final: 12 % por victoria, garantía a la décima.','Final Crocodile: 12% per win, guaranteed on the tenth.'),extra:info.extra+' '+AL_SUNA_DESC};
});
alRegisterDrop('croc3','df683_suna',.12,10);
hookBefore('killMob',m=>{
 if(m.mid!==AL_ENEMY('croc3')||G.P?.fruit!=='suna')return;
 // Owning the consumed fruit counts, just as carrying it does.
 delete G.P.alabastaPity?.df683_suna;
});

// Retain the original sprite and its equipment for each technique, across the four camera directions.
const AL_NATIVE_SEQUENCES={
 [AL_LUF]:['atk','gatling','gatling','sweep','charge','sweep','charge'],
 [SHELLS_CAST_IDS.zoro]:['sweep','charge','sweep','charge','atk']
};
const AL_CREW_ACTION_MOTION={
 rubber:[1.08,.98,5,0],axe:[.98,1.10,2,-5],blade:[1.04,.98,4,-1],sweep:[1.10,.94,3,1],
 shot:[.98,1.03,-2,-1],powder:[.97,1.04,-3,-2],kick:[1.04,1.02,4,-4],
 hoof:[1.09,.95,4,1],flower:[.98,1.04,0,-2]
};
function alCrewAction(e){
 const pose=e.crewPose,tech=CREW_TECHNIQUES[e.id]?.[pose?.index];
 if(!e.dawnCrew||!tech||!pose||e.anim!=='atk'||e.hp===0||G.t>=pose.end)return null;
 const p=clamp((G.t-pose.start)/(pose.end-pose.start),0,1),pulse=Math.sin(Math.PI*p);
 const [sx,sy,push,lift]=AL_CREW_ACTION_MOTION[tech[6]]||[1,1,2,0];
 const [dx,dy]=DIRV[e.dir]||DIRV.down;
 const amp=1+(pose.index%4)*.12;
 return {x:dx*push*pulse*amp,y:(dy*push*.48+lift)*pulse,sx:1+(sx-1)*pulse*amp,sy:1+(sy-1)*pulse};
}
hookAround('drawEnt',(next,e,cx,cy)=>{
 const action=alCrewAction(e);
 if(!action)return next(e,cx,cy);
 const {x,y,sx,sy}=action,ox=e.x-cx,oy=e.y-cy;
 const anim=e.anim,seq=AL_NATIVE_SEQUENCES[e.id]?.[e.crewPose.index];
 if((e.dir==='down'||e.dir==='up')&&seq&&e.atlas?.idx[seq]!=null)e.anim=seq;
 ctx.save();try{
  ctx.translate(ox+x,oy+y);ctx.scale(sx,sy);ctx.translate(-ox,-oy);
  if(!alCrewAttackFrame(e,cx,cy))return next(e,cx,cy);
 }finally{e.anim=anim;ctx.restore();}
});
