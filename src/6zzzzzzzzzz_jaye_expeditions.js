// Post-arc encounters, the Merry's personal missions, and their rewards.
const EXP_SITE={
 maxim:{map:SKYJ_ID,at:[336,103],boss:skyjBoss('enel'),lv:690,title:L2('Maxim a la deriva','Drifting Maxim')},
 sand:{map:GL_ID,at:[783,316],boss:AL_ENEMY('croc3'),lv:686,title:L2('Asedio de arena','Sand Siege')},
 dial:{map:SKYJ_ID,at:[173,148],boss:skyjBoss('satori'),lv:682,title:L2('El dial perdido','The Missing Dial')},
 rival:{map:GL_ID,at:[346,177],boss:skyjBoss('bellamy'),lv:684,title:L2('Duelo de Mock Town','Mock Town Duel')},
 tide:{map:'puerto_reves',at:[65,40],boss:AL_ENEMY('one'),lv:688,title:L2('Guardián de la compuerta','Floodgate Keeper')}
};
const EXP_ORB_CLUE=[151,144], EXP_RUNE=[283,146], EXP_BELL=[365,93], EXP_REBUILD=[147,145];
const EXP={run:null,peer:null};
SAVEKEYS.push('expDial','expRobin','expSupport','expBell','expWins');
const expId=key=>'exp_boss_'+key;
for(const [key,site] of Object.entries(EXP_SITE)){
 const old=BOSSES[site.boss];
 BOSSES[expId(key)]={...old,lv:site.lv,n:key==='rival'?L2('Rival de Mock Town','Mock Town Rival'):key==='tide'?site.title:old.n,moves:['exp_'+key],drops:[]};
 FAR.push('exp_'+key);NEAR.push('exp_'+key);
}
const EXP_PAL=[
 [SY.marino,SY.oro],[SY.crema,SY.rojo],[SY.celeste,SY.oro],[SY.negro,SY.rojo],[SY.oliva,SY.celeste]
];
Object.keys(EXP_SITE).forEach((key,i)=>{
 const id='c_exp_'+key,n=EXP_SITE[key].title,[m,s]=EXP_PAL[i];
 cosm(id,n,'body',()=>({k:'coat',m,s,cuff:s}),{src:n});
 it('cosi_'+id,{n,t:'cos',cos:id,price:0,rar:4,icon:['hanger']});
});
function expNear(at,r=77){return conomiNear(G.P,at,r);}
function expSignal(at,n,map=G.map.id){
 setWp({m:map,loc:at,t:n});
 if(G.P.wp)G.P.wp.exp=true;
}
function expStart(key,session=null){
 const p=G.P,M=G.map,site=EXP_SITE[key];
 if(!site||EXP.run||SKYJ_RUN.active||AL_RUN.active||M.id!==site.map||p.dead||p.dawnHelm||p.lv<site.lv||!expNear(site.at,170))return false;
 if(key==='maxim'&&!p.skyjRuns||key==='sand'&&!p.alabastaRuns||key==='dial'&&!(p.expDial>=2))return false;
 const pos=dawnPx(site.at),[x,y]=freePxNear(M,...pos,5)||pos;
 const m=spawnMob(expId(key),site.lv,x,y,0,null,true);
 Object.assign(m,{state:'fight',cd:1.15,mcd:.95,noLeash:1});
 EXP.run={key,boss:m,map:M,owner:p,last:0,ranged:0,near:0,forme:0,gate:false,session:session?.id??null,
  leader:session?.leader??null,lane:[0,0],sweep:0,conductors:[0,0],nextSupport:0};
 if(p.wp?.exp)p.wp=null;
 showBoss(m);banner(site.title,session?L2('Grupo: uno combate, otro apaga los conductores.','Party: one fights, the other disables conductors.'):'');
 return true;
}
function expEnd(run,won){
 if(EXP.run!==run)return;
 if(run.soloCrew)run.soloCrew.remove=true;
 if(!won&&!run.boss.dying)run.boss.remove=true;
 if(G.bossBar===run.boss)showBoss(null);
 EXP.run=null;
 if(!won)return;
 const p=run.owner;
 (p.expWins??={})[run.key]=1+(p.expWins[run.key]||0);
 giveCosmetic('c_exp_'+run.key);
 if(run.key==='dial'){
  p.expDial=3;
  banner(EXP_SITE.dial.title,L2('Dial recuperado. Habla con Usopp en el Merry.','Dial recovered. Talk to Usopp aboard the Merry.'));
 }
 markDirty(true);
}
hookAfter('killMob',(_,m)=>{if(EXP.run?.boss===m)expEnd(EXP.run,true);});
V33_TICKS.push(dt=>{
 const r=EXP.run;
 if(!r)return;
 const p=G.P,m=r.boss;
 if(r.map!==G.map||p!==r.owner||p.dead||p.dawnHelm||m.remove){expEnd(r,false);return;}
 if(r.soloCrew&&!r.soloCrew.remove){
  const crew=r.soloCrew;
  if(r.soloStation!==undefined){
   const i=r.soloStation,[x,y]=dawnPx(EXP_CONDUCTORS[i]);
   npcStep(crew,x,y,112,Math.min(dt,.05));
   if(dist2(crew.x,crew.y,x,y)<9**2){
    r.soloStation=undefined;r.nextSupport=G.t+24;
    expDisableConductor(r,i);
    setAnim(crew,'cheer',true);
   }
  }
 }
 if(!r.gate&&r.key==='tide'&&m.hp<m.maxhp*.55){
  r.gate=true;expSetTide(r.map,true);
  banner(L2('¡Compuerta rota!','Floodgate broken!'),L2('La calle baja se inundó. Usa el paso elevado.','Low Street flooded. Take the raised walkway.'));
 }
});
function expHurt(run,w){
 const m=run.boss;
 hurtPlayer(m.atk*w,{type:'mob',boss:true,mid:m.mid,lv:m.lv,name:m.name});
}
function expStrike(run,x,y,r,time,w,options={}){
 telegraph({shape:'circle',x,y,r,dur:time,col:'#ef954775',cb:f=>{
  if(EXP.run!==run||G.map!==run.map||run.boss.dying)return;
  if(options.orb&&expIntercept(run,f))return;
  const p=G.P;
  if(dist2(p.x,p.y,f.x,f.y)<r*r)expHurt(run,w);
  addFx({type:options.orb?'skyjLightning':'ring',trials:true,art:1,x,y,r,dur:.46,col:options.orb?'#c6f5ff':'#ffbc7c'});
 }});
}
function expLine(run,x,y,angle,length,width,duration,weight,color='#c0ecff'){
 telegraph({shape:'line',x,y,ang:angle,len:length,w:width,dur:duration,col:color+'70',cb:()=>{
  if(EXP.run!==run||run.boss.dying)return;
  const p=G.P,dx=p.x-x,dy=p.y-y,a=dx*Math.cos(angle)+dy*Math.sin(angle),b=dy*Math.cos(angle)-dx*Math.sin(angle);
  if(a>=0&&a<=length&&Math.abs(b)<=width/2)expHurt(run,weight);
  addFx({type:'bolt',x,y:y-7,x2:x+Math.cos(angle)*length,y2:y+Math.sin(angle)*length-7,dur:.24,col:color});
 }});
}
function expIntercept(run,f){
 const p=G.P;
 if(p.expSupport!=='dial'||p.expDial!==4||G.t<run.nextSupport)return false;
 const usopp=run.map.glpCrew?.crew?.find(e=>e?.id===SYRUP_USOPP&&!e.remove&&dist2(e.x,e.y,f.x,f.y)<230**2);
 if(!usopp)return false;
 run.nextSupport=G.t+13;
 usopp.dir=dirFromVec(f.x-usopp.x,f.y-usopp.y);setAnim(usopp,'atk');
 addFx({type:'line',x:usopp.x,y:usopp.y-18,x2:f.x,y2:f.y-5,dur:.25,col:'#fff0a1'});
 addFx({type:'ring',x:f.x,y:f.y,r:28,dur:.36,col:'#b4efff'});
 floatText(f.x,f.y-24,L2('¡Orbe interceptado!','Orb intercepted!'),'#aaeaff');
 return true;
}
function expForm(p){return p.srF||tmActive(p)||goroAmaruActive(p)||p.gfusen>G.t;}
hookAround('hitMob',(next,m,base,src)=>{
 const r=EXP.run;
 if(r?.key!=='rival'||m!==r.boss||src?.summon||src?.chain)return next(m,base,src);
 const p=G.P;
 if(dist2(p.x,p.y,m.x,m.y)>86**2)r.ranged++;else r.near++;
 if(expForm(p))r.forme++;
 const guarded=(r.guardUntil||0)>G.t;
 return next(m,guarded?base*.8:base,src);
});
hookAround('bossMove',(next,m,move)=>{
 const r=EXP.run,p=G.P;
 if(r?.boss!==m||move!=='exp_'+r.key)return next(m,move);
 setAnim(m,'atk');mobFace(m,p.x-m.x,p.y-m.y);
 r.sweep++;
 const [x,y]=dawnPx(EXP_SITE[r.key].at);
 if(r.key==='maxim'){
  const slope=r.sweep%2?-.17:.17,edge=r.sweep%2?x-173:x+174;
  const angle=r.sweep%2?slope:Math.PI+slope;
  const now=G.t,disabled=r.conductors.some(t=>t>now);
  m.busyT=1.65;
  expLine(r,edge,y-50,angle,346,34,.92,1.42);
  expLine(r,edge,y+64,angle,346,34,1.35,1.54);
  if(!disabled)expStrike(r,p.x,p.y,47,1.56,1.88);
  else floatText(m.x,m.y-62,L2('Raigo interrumpido','Raigo interrupted'),'#9ef3b2');
 }else if(r.key==='sand'){
  const off=r.sweep%2?56:-56;
  expStrike(r,x+off,y,57,.89,1.63);expStrike(r,x-off,y+42,56,1.34,1.75);m.busyT=1.47;
  r.sand={x:x+off,y,end:G.t+3.7};
  const robin=r.map.glpCrew?.crew?.find(e=>e?.id===AL_ROBIN&&!e.remove&&dist2(e.x,e.y,r.sand.x,r.sand.y)<180**2);
  if(p.expSupport==='robin'&&p.expRobin===3&&robin&&G.t>=r.nextSupport){
   r.sand.end=G.t;r.nextSupport=G.t+18;
   floatText(robin.x,robin.y-39,L2('¡Ruta despejada!','Route cleared!'),'#f1b9ed');
   addFx({type:'ring',x:x+off,y,r:56,dur:.4,col:'#efaaed'});
  }
 }else if(r.key==='dial'){
  expStrike(r,p.x,p.y,40,.92,1.2,{orb:true});expStrike(r,p.x+(r.sweep%2?54:-54),p.y+23,36,1.34,1.4,{orb:true});m.busyT=1.44;
 }else if(r.key==='rival'){
  if(r.forme>=3){r.forme=0;r.guardUntil=G.t+2.2;
   floatText(m.x,m.y-55,L2('Guardia · 2 s','Guard · 2 s'),'#ffda9b');
   expStrike(r,m.x,m.y,49,.89,1.36);m.busyT=1.18;
  }else if(r.ranged>r.near+2){
   r.ranged=0;floatText(m.x,m.y-55,L2('Avance bajo cobertura','Cover rush'),'#ffda9b');
   const angle=Math.atan2(p.y-m.y,p.x-m.x),map=G.map;
   expLine(r,m.x,m.y,angle,142,30,.82,1.5);
   addFx({type:'ring',x:m.x,y:m.y,r:29,dur:.72,col:'#f5d89d',tick:.70,cbTick:f=>{
    if(EXP.run!==r||G.map!==map||m.dying||f.dashed)return;
    f.dashed=true;for(let i=0;i<7;i++)moveEnt(map,m,Math.cos(angle)*7,Math.sin(angle)*7);
   }});
   m.busyT=.95;
  }else {expStrike(r,p.x,p.y,30,.92,1.37);m.busyT=1.02;}
 }else{
  const d=r.gate?57:42;
  expStrike(r,p.x,p.y,d,.9,r.gate?1.63:1.28);
  if(r.gate)expLine(r,x-118,y+32,0,232,29,1.32,1.45,'#a8edff');
  m.busyT=1.48;
 }
 m.skyjStrikeAt=G.t+.9;sfx('cast');
});

// Local and remote players use the same expedition identity and two physical stations.
const EXP_CONDUCTORS=[[325,101],[347,105]];
function expPartySend(verb,run,station){
 if(!run?.session||!PARTY.id)return;
 nfxPush({k:'exp702',v:verb,s:run.session,j:station});
 netPresence(true);
}
function expMaximStart(){
 if(!PARTY.id||!partyNear().length){
  if(!expStart('maxim'))return false;
  const p=G.P,r=EXP.run;
  r.soloCrew=spawnNPC(SYRUP_USOPP,p.x-18,p.y+10,r.map.id,{scene:true,noTag:true});
  banner(EXP_SITE.maxim.title,L2('Pide a Usopp que apague un conductor cercano.','Ask Usopp to disable a nearby conductor.'));
  return true;
 }
 if(PARTY.id===NET.myId){
  const id=NET.myId+'-'+Math.floor(G.t*100).toString(36);
  if(!expStart('maxim',{id,leader:NET.myId}))return false;
  expPartySend('offer',EXP.run);return true;
 }
 if(EXP.peer?.until>G.t&&EXP.peer.leader===PARTY.id)
  return expStart('maxim',{id:EXP.peer.id,leader:EXP.peer.leader});
 toast(L2('El líder debe iniciar la revancha en el Maxim.','The party leader must start the rematch on the Maxim.'),'info');
 return false;
}
function expConductor(index){
 const r=EXP.run;
 if(r?.key!=='maxim'||!expNear(EXP_CONDUCTORS[index],65)||(r.conductors[index]||0)>G.t)return;
 if(r.session){expDisableConductor(r,index);expPartySend('switch',r,index);return;}
 if(r.soloCrew&&!r.soloCrew.remove&&r.soloStation===undefined&&r.nextSupport<=G.t)r.soloStation=index;
}
function expDisableConductor(r,index){
 r.conductors[index]=G.t+9;
 floatText(...dawnPx(EXP_CONDUCTORS[index]),L2('Apagado · 9 s','Offline · 9 s'),'#9ff9bd');
}
hookAround('nfxPlay',(next,r,e)=>{
 if(e?.k!=='exp702')return next(r,e);
 const p=G.P;
 if(!p||p.dead||!PARTY.id||r.pt!==PARTY.id||r.map!==SKYJ_ID||p.map!==SKYJ_ID||e.m!==SKYJ_ID||
  typeof e.s!=='string'||!e.s.startsWith(PARTY.id+'-')||!/^[-a-z0-9]{3,24}$/.test(e.s))return;
 if(e.v==='offer'&&r.id===PARTY.id&&dist2(r.x,r.y,...dawnPx(EXP_SITE.maxim.at))<380**2){
  EXP.peer={id:e.s,leader:r.id,until:G.t+4};
  return;
 }
 const run=EXP.run,index=e.j;
 if(e.v!=='switch'||run?.key!=='maxim'||run.session!==e.s||!Number.isInteger(index)||index<0||index>1||
  dist2(r.x,r.y,...dawnPx(EXP_CONDUCTORS[index]))>96**2)return;
 run.sweepOff=G.t;
 run.conductors[index]=G.t+9;
});
V33_TICKS.push(()=>{
 const r=EXP.run;
 if(r?.session&&r.leader===NET.myId&&G.t>(r.last||0)+1){
  r.last=G.t;expPartySend('offer',r);
 }
});
XACT.exp_conductor0=[L2('Apagar conductor oeste','Disable west conductor'),'ways',()=>expConductor(0)];
XACT.exp_conductor1=[L2('Apagar conductor este','Disable east conductor'),'ways',()=>expConductor(1)];
XACT.exp_usopp0=[L2('Pedir ayuda a Usopp en el conductor oeste','Ask Usopp for help at the west conductor'),'ways',()=>expConductor(0)];
XACT.exp_usopp1=[L2('Pedir ayuda a Usopp en el conductor este','Ask Usopp for help at the east conductor'),'ways',()=>expConductor(1)];
XACT.exp_maxim=[L2('Iniciar revancha del Maxim','Start the Maxim rematch'),'sword',expMaximStart];
XACT.exp_sand=[L2('Iniciar asedio de arena','Start Sand Siege'),'sword',()=>expStart('sand')];
XACT.exp_rival=[L2('Desafiar al rival','Challenge the rival'),'sword',()=>expStart('rival')];
XACT.exp_dial=[L2('Recuperar el dial de Satori','Recover Satori’s dial'),'sword',()=>expStart('dial')];
XACT.exp_tide=[L2('Enfrentar al Guardián','Fight the Keeper'),'sword',()=>expStart('tide')];
XACT.exp_clue=[L2('Examinar huellas y fragmentos de dial','Examine footprints and dial fragments'),'ways',()=>{
 const p=G.P;if(!skyjOnIsland()||p.expDial!==1||!expNear(EXP_ORB_CLUE))return;
 p.expDial=2;markDirty(true);expSignal(EXP_SITE.dial.at,EXP_SITE.dial.title);
 toast(L2('Un fragmento de la Prueba de los Orbes. Sigue hacia Upper Yard.','A fragment from the Ordeal of Orbs. Head into Upper Yard.'),'quest');
}];
XACT.exp_inscription=[L2('Copiar la inscripción de Shandora','Copy Shandora’s inscription'),'ways',()=>{
 const p=G.P;if(!skyjOnIsland()||p.expRobin!==1||!expNear(EXP_RUNE))return;
 p.expRobin=2;markDirty(true);toast(L2('Inscripción copiada. Enséñasela a Robin en el Merry.','Inscription copied. Show Robin aboard the Merry.'),'quest');
}];
function expChooseBell(mode){
 const p=G.P;
 if(!p.skyjRuns||p.expBell||!skyjOnIsland())return;
 p.expBell=mode;expCelebrate(G.map);giveCosmetic('c_exp_bell');markDirty(true);
 toast(mode==='merry'?L2('Réplica instalada bajo cubierta.','Replica installed below deck.'):L2('Campana restaurada en la plaza.','Bell restored in the square.'),'quest');
}
cosm('c_exp_bell',L2('Abrigo de la campana','Bell coat'),'body',()=>({k:'coat',m:SY.celeste,s:SY.oro}),{src:'Shandora'});
it('cosi_c_exp_bell',{n:L2('Abrigo de la campana','Bell coat'),t:'cos',cos:'c_exp_bell',price:0,rar:4,icon:['hanger']});
DLG_HOOKS.push((npc,opts)=>{
 const p=G.P;
 if((npc.aboard||G.map?.id==='merry_bajo')&&npc.id===SYRUP_USOPP&&p.skyjRuns){
  opts.push({label:L2('El dial perdido','The Missing Dial'),icon:['ways'],fn:()=>{
   closeDialog();
   if(!p.expDial){p.expDial=1;markDirty(true);}
   if(p.expDial===3){p.expDial=4;p.expSupport='dial';markDirty(true);}
   if(p.expDial===4){
    toast(L2('Usopp usará el dial si va contigo a tierra.','Usopp uses the dial when in your shore party.'),'info');return;
   }
   expSignal(p.expDial===1?EXP_ORB_CLUE:EXP_SITE.dial.at,EXP_SITE.dial.title,SKYJ_ID);
  }});
  if(p.expDial===4)opts.push({label:p.expSupport==='dial'?L2('Apoyo de Usopp: retirar Dial','Usopp support: remove Dial'):L2('Apoyo de Usopp: equipar Dial','Usopp support: equip Dial'),icon:['ways'],fn:()=>{
   p.expSupport=p.expSupport==='dial'?null:'dial';markDirty(true);closeDialog();
  }});
 }
 if((npc.aboard||G.map?.id==='merry_bajo')&&npc.id===AL_ROBIN&&p.skyjRuns){
  opts.push({label:L2('La inscripción de Shandora','Shandora’s inscription'),icon:['ways'],fn:()=>{
   closeDialog();
   if(p.expRobin===2){
    p.expRobin=3;p.expSupport='robin';giveCosmetic('c_exp_bell');markDirty(true);
    toast(L2('Robin ha descifrado la inscripción.','Robin deciphered the inscription.'),'quest');
   }else if(p.expRobin!==3){
    p.expRobin=1;markDirty(true);expSignal(EXP_RUNE,L2('Inscripción de Shandora','Shandora inscription'),SKYJ_ID);
   }else toast(L2('La inscripción ya está en el cuaderno de Robin.','The inscription is in Robin’s notebook.'),'info');
  }});
  if(p.expRobin===3)opts.push({label:p.expSupport==='robin'?L2('Apoyo de Robin: retirar','Robin support: remove'):L2('Apoyo de Robin: abrir paso','Robin support: clear passage'),icon:['ways'],fn:()=>{
   p.expSupport=p.expSupport==='robin'?null:'robin';markDirty(true);closeDialog();
  }});
 }
 if(npc.id==='skyj_conis'&&p.skyjRuns&&!p.expBell){
  opts.push({label:L2('Restaurar la campana en Angel Island','Restore the bell on Angel Island'),icon:['ways'],fn:()=>{closeDialog();expChooseBell('plaza');}});
  opts.push({label:L2('Instalar una réplica en el Merry','Install a replica aboard the Merry'),icon:['ways'],fn:()=>{closeDialog();expChooseBell('merry');}});
 }
 if(npc.id==='skyj_conis'&&p.skyjRuns)opts.push({label:L2('Marcar la revancha del Maxim','Mark the Maxim rematch'),icon:['ways'],fn:()=>{closeDialog();expSignal(EXP_SITE.maxim.at,EXP_SITE.maxim.title,SKYJ_ID);}});
 if(npc.id==='alabasta_vivi'&&p.alabastaRuns)opts.push({label:L2('Marcar el asedio de arena','Mark Sand Siege'),icon:['ways'],fn:()=>{closeDialog();expSignal(EXP_SITE.sand.at,EXP_SITE.sand.title,GL_ID);}});
});
function expRegionalAction(){
 const p=G.P,r=EXP.run;
 if(!p||p.dead||p.dawnHelm)return null;
 if(r?.key==='maxim'&&(r.session||r.soloCrew)){
  if(!r.session&&(r.soloCrew.remove||r.soloStation!==undefined||r.nextSupport>G.t))return null;
  const i=EXP_CONDUCTORS.findIndex((at,j)=>expNear(at,65)&&r.conductors[j]<=G.t);
  return i<0?null:(r.session?'exp_conductor':'exp_usopp')+i;
 }
 if(r||SKYJ_RUN.active||AL_RUN.active)return null;
 if(skyjOnIsland()){
  if(p.expDial===1&&expNear(EXP_ORB_CLUE))return 'exp_clue';
  if(p.expRobin===1&&expNear(EXP_RUNE))return 'exp_inscription';
  if(p.expDial>=2&&p.lv>=682&&expNear(EXP_SITE.dial.at))return 'exp_dial';
  if(p.skyjRuns&&p.lv>=690&&expNear(EXP_SITE.maxim.at))return 'exp_maxim';
 }
 if(alFoot()&&p.alabastaRuns&&p.lv>=686&&expNear(EXP_SITE.sand.at))return 'exp_sand';
 if(skyjOnJaya()&&p.lv>=684&&expNear(EXP_SITE.rival.at))return 'exp_rival';
 if(G.map?.tidePort&&p.lv>=688&&expNear(EXP_SITE.tide.at))return 'exp_tide';
 return null;
}
hookAround('interactTarget',(next,...args)=>{
 const key=expRoofAction()||expTideAction()||expRegionalAction();
 return key?{kind:'xact',label:XACT[key][0],icon:XACT[key][1],o:{xact:key}}:next(...args);
});

hookAround('moveEnt',(next,M,e,dx,dy)=>{
 const r=EXP.run,b=r?.sand;
 if(e===G.P&&b?.end>G.t&&M===r.map){
  const inside=(x,y)=>((x-b.x)/50)**2+((y-b.y)/29)**2<1;
  if(!inside(e.x,e.y)&&inside(e.x+dx,e.y+dy))return false;
 }
 return next(M,e,dx,dy);
});

function expCelebrate(M){
 if(!M?.skypiea||G.P?.expBell!=='plaza')return;
 for(const [id,at] of [['skyj_celebrant1',[144,144]],['skyj_celebrant2',[149,148]],['skyj_celebrant3',[152,145]]]){
  if(!G.ents.some(e=>e.map===M.id&&e.id===id&&!e.remove))
   spawnNPC(id,...dawnPx(at),M.id,{face:'down',scene:true,expCelebrant:true});
 }
}
for(const [i,src] of ['skyj_angel','skyj_pagaya','skyj_beret'].entries()){
 const def=NPCS[src];
 NPCS['skyj_celebrant'+(i+1)]={...def,atlas:()=>getAtlas('exp:celebrant:'+src,()=>buildAtlas(def.look,['idle','walk','cheer'],drawHero)),n:L2('Vecino de Angel Island','Angel Island resident'),
  lines:[L2('Ya podemos volver a tocar la campana desde la plaza.','We can ring the bell from the square again.')]};
}
hookAfter('setMap',(_,M)=>{if(M===G.map)expCelebrate(M);});
V33_TICKS.push(dt=>{
 if(!G.map?.skypiea||G.P?.expBell!=='plaza')return;
 for(const e of G.ents)if(e.map===G.map.id&&e.expCelebrant){
  setAnim(e,'cheer',true);stepAnim(e,dt,2.5);
 }
});
