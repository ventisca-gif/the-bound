// Drum Island, a replayable Grand Line expedition.
const DRUM='Isla Drum',DRUM_LV=650,DRUM_PIER=[476,475],DRUM_MOOR=[476,486];
const DR_R=[419,379,535,483],DR_CH='dr_chopper',DR_LUF=SHELLS_CAST_IDS.luffy;
const DR_FOES=[
 ['dr_lapahn','Lapahn',650,'lapahn',[56,3.96,3.58,82],['charge','dr_snow'],[476,455],'Embestida y avalancha'],
 ['dr_chess','Chess',652,'chess',[62,4.08,3.68,76],['dr_arrow','volley'],[475,443],'Flechas dirigidas y abanico de flechas'],
 ['dr_kuromarimo','Kuromarimo',654,'kuromarimo',[65,4.16,3.73,84],['dr_glove','slam'],[477,431],'Guantes de púas y golpe al suelo'],
 ['dr_chessmarimo','Chessmarimo',656,'kuromarimo',[71,4.22,3.82,83],['dr_glove','dr_arrow'],[475,419],'Guantes y flechas'],
 ['dr_wapol','Wapol',658,'wapol',[77,4.32,3.92,84],['dr_maw','dr_cannon'],[476,404],'Mandíbula Baku Baku y cañón']
];
const DR_RUN={active:null},DR_ASSET={cache:new Map()};
SAVEKEYS.push('drumRuns','drumPity','drumChopper','drumLuffyCoat');
CREW_POW_ARCS.push(['drum',DRUM,P=>P.drumRuns||0]);
const DR_ROLES={kureha:['Dra. Kureha','A la sala, rápido. La fiebre lleva demasiado tiempo.','Quick, to the infirmary. The fever has lasted too long.'],
 hiriluk:['Dr. Hiriluk','Un sueño puede sobrevivir al invierno.','A dream can survive the winter.'],
 dalton:['Dalton','El castillo está al norte. Yo mantendré abierto el paso.','The castle is north. I’ll keep the route open.'],
 chopper:['Tony Tony Chopper','Yo soy médico. Déjame examinar a Nami.','I’m a doctor. Let me examine Nami.']};
function drAtlas(key) {
 if(DR_ASSET.cache.has(key))return DR_ASSET.cache.get(key);
 const form=key.startsWith('form')?+key.slice(4):-1;
 const actor=form>=0?form:DR_ACTOR_ROWS.indexOf(key),animated=key==='chopper'||key==='luffy',im=DR_ASSET[animated?key:form>=0?'forms':'cast'];
 if(!im)return getAtlas('dr:fallback:'+key,()=>buildAtlas(LK({g:key==='kureha'?'f':'m',hair:HAIRS.blanco,
  main:SY.marino,outfit:'guard'}),['idle','walk','atk','cast','hurt']));
 if(!animated&&actor<0)return getAtlas('dr:lapahn',()=>mobAtlas(44,48,(p,d,a,f)=>{
  const y=31-(a==='walk'&&f%2?3:0),mid=C('#adbad1'),white=C('#e8f4f7');
  p.ell(22,y,15,13,mid);p.ell(21,y-3,11,10,white);p.ell(17,y-17,4,11,mid);
  p.ell(26,y-17,4,11,white);p.ell(22,y+9,14,4,mid);
  if(d!=='up'){p.set(18,y-6,C('#381d33'));p.set(26,y-6,C('#381d33'));p.rect(20,y-3,5,4,white);}
 }));
 const size=DR_CELL,dirs=['down','up','left','right'];
 const dim=key==='chopper'?40:key==='luffy'?54:key==='wapol'?76:form>=0?60:56;
 const idx={};
 let count=0;
 for(const a of ['idle','walk','atk','cast','hurt']){
  idx[a]=count;count+=ANIMS[a][1];
 }
 const canvas=mkCanvas(dim*count,dim*4),g=canvas.getContext('2d');
 g.imageSmoothingEnabled=false;
 const drawn=dim-8,pad=4;
 for(const [i,d] of dirs.entries())for(const a in idx)for(let f=0;f<ANIMS[a][1];f++){
  const pose=a==='walk'?[0,1,0,2][f]:a==='atk'||a==='cast'?[0,3,3,0][f]:0;
  const step=a==='walk'&&f%2?-1:0,thrust=a==='atk'?[0,1,3,1][f]:0;
  const dx=(d==='left'?-1:d==='right'?1:0)*thrust;
  const row=animated?pose:actor;
  const sx=i*size,sy=row*size,x=(idx[a]+f)*dim+pad+dx,y=DIRI[d]*dim+pad+step;
  if(!animated&&a==='walk'){
   const cut=Math.round(size*.72),upper=Math.round(drawn*cut/size),half=drawn/2;
   g.drawImage(im,sx,sy,size,cut,x,y,drawn,upper);
   for(let leg=0;leg<2;leg++){
    const short=f===0&&leg===0||f===2&&leg===1?2:0;
    g.drawImage(im,sx+leg*size/2,sy+cut,size/2,size-cut,x+leg*half,y+upper,half,drawn-upper-short);
   }
  }else g.drawImage(im,sx,sy,size,size,x,y,drawn,drawn);
 }
 const atlas={img:canvas,fw:dim,fh:dim,idx,ax:dim>>1,ay:dim-6,drawPortrait(cvs){
  const x=cvs.getContext('2d'),scale=Math.min(cvs.width,cvs.height);
  x.clearRect(0,0,cvs.width,cvs.height);x.imageSmoothingEnabled=false;
  x.drawImage(canvas,0,DIRI.down*dim,dim,dim,(cvs.width-scale)/2,(cvs.height-scale)/2,scale,scale);
 }};
 DR_ASSET.cache.set(key,atlas);return atlas;
}
hookAround('mobAtlasFor',(next,a)=>a?.[0]==='drum_actor'?drAtlas(a[1]):next(a));
for(const [id,name,lv,look,[hp,atk,def,spd],moves] of DR_FOES)BOSSES[id]={n:name,lv,art:['drum_actor',look],hp,atk,def,spd,r:33,moves,drops:[],where:DRUM};
for(const [id,[name,es,en]] of Object.entries(DR_ROLES))
 NPCS['dr_'+id]={n:name,title:DRUM,lines:[L2(es,en)],look:LK({}),atlas:()=>drAtlas(id),quests:[]};
function drOnFoot(P=G.P,M=G.map){return M?.grandLine&&P?.dawnBoat?.drum&&!P.dawnHelm&&!P.dead;}
function drInBounds(x,y){return x>=DR_R[0]&&x<=DR_R[2]&&y>=DR_R[1]&&y<=DR_R[3];}
function drPopulate(M){
 if(!M?.grandLine||M.drum)return;
 M.drum={};
 for(let y=DR_R[1];y<=DR_R[3];y++)for(let x=DR_R[0];x<=DR_R[2];x++){
  const edge=Math.hypot((x-476)/53,(y-430)/51);
  if(edge>1+.025*Math.sin(x*.65+y*.28))continue;
  const i=M.I(x,y);
  M.ter[i]=Math.abs(x-476)<4&&y>=395?T.COBBLE:T.SNOW;
 }
 for(const [ax,ay,rx,ry] of [[445,425,10,14],[458,404,8,10],[491,403,8,12],[505,419,11,15],[514,438,8,9]]){
  for(let y=ay-ry;y<=ay+ry;y++)for(let x=ax-rx;x<=ax+rx;x++){
   if(Math.hypot((x-ax)/rx,(y-ay)/ry)>1)continue;
   const i=M.I(x,y);M.ter[i]=y<ay-ry*.45?T.SNOW:T.FACE;M.solidO[i]=1;
  }
 }
 rectTer(M,473,474,479,479,T.PLANK,1);
 rectTer(M,461,461,492,465,T.COBBLE,1);
 rectTer(M,467,398,485,407,T.COBBLE,1);
 for(const [x,y] of [[460,459],[490,454],[466,467],[488,468],[458,440],[496,441]])
  addBuilding(M,x,y,7,5,{style:'inn',roof:'blue',box:true});
 for(const [x,y] of [[449,421],[503,414],[437,434],[513,437]])
  addBuilding(M,x,y,11,7,{style:'puerto',roof:'slate',big:true});
 addBuilding(M,476,394,15,8,{style:'inn',roof:'blue',big:true});
 for(let y=409;y<=471;y+=3)for(let x=435;x<=518;x+=3)
  if(M.ter[M.I(x,y)]===T.SNOW&&M.objAt[M.I(x,y)]<0&&hash2(x,y,59)>.86)addObj(M,'tree',x,y,{sp:'pinonev',solid:false});
 M.npcDefs??=[];
 for(const [id,x,y] of [['dr_dalton',475,469],['dr_kureha',478,403],['dr_chopper',472,405]])
  M.npcDefs.push({id,x,y,face:'down'});
}
hookAfter('makeGrandLine',M=>{drPopulate(M);return M;});
hookAfter('setMap',(_,M)=>{
 if(M?.drum&&G.map===M&&G.P?.drumChopper)
  for(const e of G.ents)if(e.id===DR_CH&&!e.dawnCrew)e.remove=true;
});

hookAround('glpDrawMissingChunk',(next,M,g,cx,cy,ox,oy)=>{
 if(!M?.drum||!drInBounds(cx*CH+CH/2,cy*CH+CH/2))return next(M,g,cx,cy,ox,oy);
 for(let y=cy*CH;y<(cy+1)*CH;y++)for(let x=cx*CH;x<(cx+1)*CH;x++){
  const t=M.ter[M.I(x,y)];g.fillStyle=t===T.SNOW?'#cbdde9':GLP_FAST_TERRAIN[t]||'#347ca4';
  g.fillRect(x*16-ox,y*16-oy,16,16);
 }
});
hookAfter('otherPOI',(out,M)=>{
 if(M.drum)out.push({c:'ship',x:DRUM_MOOR[0],y:DRUM_MOOR[1],t:DRUM},{c:'inn',x:476,y:403,t:L2('Castillo de Drum','Drum Castle')});
 return out;
});
function drDockKey(){
 const P=G.P,M=G.map;
 if(!M?.drum||!P||P.dead||G.fading||DR_RUN.active)return null;
 if(P.dawnHelm?.kind==='skiff'&&!merryDeck()&&conomiNear(P,DRUM_MOOR,68))return P.lv>=DRUM_LV?'dr_land':'dr_lock';
 if(drOnFoot(P,M)&&conomiNear(P,DRUM_PIER,35))return 'dr_sail';
 return null;
}
XACT.dr_land=[L2('Desembarcar en Isla Drum','Land on Drum Island'),'ways',()=>{
 if(drDockKey()==='dr_land')dawnIslandDock(true,'drum',DRUM_PIER,DRUM_MOOR,DRUM,L2('Busca a Dalton. Nami necesita un médico.','Find Dalton. Nami needs a doctor.'));
}];
XACT.dr_sail=[L2('Volver al Going Merry','Return to the Going Merry'),'ways',()=>{
 if(drDockKey()==='dr_sail')dawnIslandDock(false,'drum',DRUM_PIER,DRUM_MOOR,DRUM,'');
}];
XACT.dr_lock=[L2('Drum · nivel 650','Drum · level 650'),'ways',()=>toast(L2('Necesitas nivel 650.','You need level 650.'),'info')];
hookAround('interactTarget',next=>{const k=drDockKey();return k?{kind:'xact',label:XACT[k][0],icon:'ways',o:{xact:k}}:next();});

function drSceneActor(g,k,d,x,y,h,pose='idle',f=0) {
 const a=NPCS[k]?npcAtlas(k):drAtlas(k);
 if(!a)return;
 const w=Math.round(h*a.fw/a.fh);
 atlasBlit(g,a,(a.idx[pose]??a.idx.idle)+f,DIRI[d],x-w/2,y-h,w,h);
}
function drScene(g,t,part){
 if(DR_ASSET.vista)g.drawImage(DR_ASSET.vista,0,0,256,144);
 else{cnSky(g,'#4d6885','#e2f4ff');cnR(g,'#d6e7f7',0,89,256,55);}
 if(part===1){
  cnR(g,'#48566d',0,24,256,120);cnR(g,'#71849a',9,32,235,71);cnR(g,'#29384f',12,75,230,60);
  for(let x=14;x<242;x+=16)for(let y=34;y<96;y+=12)cnR(g,'#54687b',x+(y%3)*3,y,14,1);
  cnR(g,'#324d72',124,94,96,30);cnR(g,'#8ba7c8',124,91,96,14);
  drSceneActor(g,'nami','left',171,106,35);
  drSceneActor(g,'kureha','right',207,134,63);
  drSceneActor(g,'chopper','right',106,136,37);
  drSceneActor(g,'hiriluk','right',61,110,47);
 }else{
  drSceneActor(g,'luffy','right',116,133,55,part===0?'walk':'idle',part===0?Math.floor(t*7)%4:0);
  drSceneActor(g,part===0?'sanji':'chopper','left',part===0?166:154,135,part===0?54:36);
  drSceneActor(g,part===0?'dalton':'kureha','left',207,128,54);
  for(let i=0;i<34;i++){
   const x=(i*43+Math.floor(t*(8+i%7)))%256,y=(i*31+Math.floor(t*(12+i%4)))%144;
   cnR(g,part===2?'#f3aabe':'#daeaff',x,y,i%3===0?2:1,1);
  }
 }
}
CN_SC.dr_arrival=(g,t)=>drScene(g,t,0);
CN_SC.dr_medic=(g,t)=>drScene(g,t,1);
CN_SC.dr_sakura=(g,t)=>drScene(g,t,2);
const DR_CINES=[
 [{s:'dr_arrival',title:DRUM,txt:L2('Nami arde de fiebre. Dalton señala el castillo: la doctora Kureha vive en la cima. Luffy toma a Nami a cuestas y Sanji abre paso en la nieve.','Nami has a burning fever. Dalton points to the castle: Dr. Kureha lives at the summit. Luffy carries Nami while Sanji breaks a trail through the snow.')}],
 [{s:'dr_medic',title:'Chopper',txt:L2('Kureha: La fiebre de Nami bajará con reposo. Chopper aprendió con Hiriluk que una cura también puede devolver la esperanza. El antiguo rey Wapol viene a reclamar el castillo.','Kureha: Rest will bring Nami’s fever down. Hiriluk taught Chopper that medicine can also restore hope. King Wapol is coming to reclaim the castle.')}],
 [{s:'dr_sakura',title:L2('La nieve rosa de Hiriluk','Hiriluk’s pink snow'),txt:L2('Nami ya puede volver al Merry. Kureha ilumina la nieve con el sueño de Hiriluk y Luffy invita a Chopper a ser el médico de la tripulación. Habla con Chopper en el castillo si quieres llevarlo contigo.','Nami can return to the Merry. Kureha lights the snow with Hiriluk’s dream and Luffy asks Chopper to be the crew’s doctor. Talk to Chopper at the castle to bring him along.')}]
];
function drEnd(run) {
 if(!run||DR_RUN.active!==run)return;
 if(run.boss&&!run.boss.dying)run.boss.remove=true;
 if(run.boss===G.bossBar)showBoss(null);
 if(G.P.wp?.drum)G.P.wp=null;
 DR_RUN.active=null;
}
function drNext(run) {
 if(DR_RUN.active!==run)return;
 const [,name,,,,,at]=DR_FOES[run.stage];
 const [x,y]=dawnPx(at);
 run.at=freePxNear(run.map,x,y,4)||[x,y];
 G.P.wp={m:GL_ID,loc:run.at.map(n=>n>>4),t:name,drum:true};
 banner(DRUM,L2('Sigue el camino hasta ','Follow the trail to ')+name);
}
function drStart() {
 const P=G.P;
 if(!drOnFoot()||DR_RUN.active||P.lv<DRUM_LV||!P.dawnCrewJoined){
  toast(L2('Ven al puerto de Drum con tu tripulación y nivel 650.','Come to Drum with your crew at level 650.'),'info');return;
 }
 closeDialog();
 const run=DR_RUN.active={map:G.map,stage:0,boss:null};
 P.drumLuffyCoat??=true;markDirty(true);
 cinePlay(DR_CINES[0],()=>drNext(run));
}
DLG_HOOKS.push((npc,opts)=>{
 const p=G.P;
 if(npc.id==='dr_dalton'){
  opts.push({label:L2('Armaduras de Drum','Drum armor'),icon:['anvil'],fn:drArmorTalk});
  if(p.dawnCrewJoined)opts.push({label:L2('Organizar tripulación','Manage crew'),icon:['talk'],fn:()=>{closeDialog();dawnCrewMenu();}});
  if(DR_RUN.active)opts.push({label:L2('Abandonar expedición','Leave expedition'),icon:['talk'],fn:()=>{drEnd(DR_RUN.active);closeDialog();}});
  else opts.unshift({label:p.drumRuns?L2('Repetir el arco de Drum','Replay the Drum arc'):L2('Empezar el arco de Drum','Begin the Drum arc'),icon:['talk'],fn:drStart});
 }
 if(npc.id===DR_CH&&p.drumRuns&&!p.drumChopper&&p.dawnCrewJoined&&drOnFoot())opts.unshift({
  label:L2('Reclutar a Chopper','Recruit Chopper'),icon:['talk'],fn:()=>{
   if(p.drumChopper||!p.drumRuns||!drOnFoot())return;
   p.drumChopper=true;npc.remove=true;markDirty(true);closeDialog();
   banner('Tony Tony Chopper',L2('Médico a bordo. Elígelo en Tripulación para que baje contigo.','Doctor aboard. Pick him in Crew to bring him ashore.'));
  }});
 if(npc.id===DR_LUF&&p.drumRuns&&(npc.dawnCrew||npc.aboard||G.map?.merryBajo))opts.push({
  label:p.drumLuffyCoat?L2('Armario de Luffy · ropa habitual','Luffy’s wardrobe · usual clothes'):L2('Armario de Luffy · abrigo de Drum','Luffy’s wardrobe · Drum coat'),
  icon:['hanger'],fn:()=>{p.drumLuffyCoat=!p.drumLuffyCoat;
   if(G.map?.merryBajo)npc.atlas=npcAtlas(npc.id);
   drCoatCrew();markDirty(true);closeDialog();}});
});
V33_TICKS.push(dt=>{
 const r=DR_RUN.active,p=G.P,M=G.map;
 if(M?.grandLine||M?.dawn){
  drCoatCrew();
  for(const e of G.ents)if(e.id===DR_CH&&e.dawnCrew&&e.drumForm!=null&&G.t>=e.actionUntil){
   e.drumForm=null;e.atlas=drAtlas('chopper');
  }
 }
 if(!r)return;
 if(!drOnFoot(p,M)||M!==r.map||!drInBounds(p.x>>4,p.y>>4)){drEnd(r);return;}
 if(r.boss?.remove&&!r.boss.dying){drEnd(r);return;}
 if(r.boss||!r.at||dist2(p.x,p.y,...r.at)>118**2)return;
 const [id]=DR_FOES[r.stage],d=BOSSES[id],b=spawnMob(id,d.lv,...r.at,0,null,true);
 Object.assign(b,{state:'fight',cd:1.2,mcd:1.4,noLeash:1});
 r.boss=b;r.at=null;p.wp=null;showBoss(b);sfx('boss');
});
hookAfter('killMob',(_,m)=>{
 const r=DR_RUN.active,p=G.P;
 if(r?.boss!==m)return;
 drGiveLoot(m);r.boss=null;r.stage++;
 if(r.stage===DR_FOES.length){
  drEnd(r);p.drumRuns=(p.drumRuns||0)+1;markDirty(true);
  cinePlay(DR_CINES[2]);return;
 }
 if(r.stage===3)cinePlay(DR_CINES[1],()=>drNext(r));else drNext(r);
});
const DR_MOVES={
 dr_snow:[53,1.05,1.30,'#b7eaff',2],
 dr_arrow:[32,.72,1.25,'#75bde3',1],
 dr_glove:[49,.84,1.35,'#e7ac65',2],
 dr_maw:[52,1.05,1.52,'#d6cfea',0],
 dr_cannon:[63,1.22,1.62,'#ffb176',0]
};
FAR.push('dr_arrow','dr_cannon','dr_snow');
NEAR.push('dr_glove','dr_maw','dr_snow');
function drStrike(run,m,key,x,y,r,dur,power,col,row){
 telegraph({shape:'circle',x,y,r,dur,col:col+'48',cb:f=>{
  if(DR_RUN.active!==run||run.boss!==m||m.dying||m.remove||G.map!==run.map)return;
  const p=G.P;
  const dx=p.x-f.x,dy=(p.y-f.y)/.6;
  if(dx*dx+dy*dy<=r*r)hurtPlayer(m.atk*power,{
   type:'mob',boss:true,mid:m.mid,name:m.name,lv:m.lv,slow:key==='dr_snow'?2:0
  });
  burst(x,y,18,{sp:90,up:30,g:100,life:.45,c:[col,'#eef5ff']});
  addFx({type:'drumArt',row,x,y,r,dur:.50});
 }});
}
hookAround('bossMove',(next,m,key)=>{
 const a=DR_MOVES[key],run=DR_RUN.active;
 if(!a||run?.boss!==m)return next(m,key);
 const p=G.P,[r,dur,power,col,row]=a,remote=FAR.includes(key);
 const x=remote?p.x:m.x,y=remote?p.y:m.y;
 m.busyT=dur+.1;mobFace(m,p.x-m.x,p.y-m.y);setAnim(m,'atk');
 drStrike(run,m,key,x,y,r,dur,power,col,row);
 if(key==='dr_cannon'&&m.enraged){
  // The second shot covers his flank, with a longer warning and its own footprint.
  const sign=p.x<m.x?-1:1;
  drStrike(run,m,key,x-sign*68,y+20,49,dur+.48,power*.75,col,row);
  m.busyT+=.48;
 }
 sfx('cast');
});
hookAround('drawFx',(next,f,cx,cy)=>{
 if(f.type!=='drumArt')return next(f,cx,cy);
 const im=DR_ASSET.fx;
 if(!im)return;
 const i=clamp(Math.floor(f.t/f.dur*4),0,3),r=f.r;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalAlpha=clamp((1-f.t/f.dur)*4,0,1);
 ctx.drawImage(im,i*DR_CELL,f.row*DR_CELL,DR_CELL,DR_CELL,f.x-cx-r,f.y-cy-r*1.45,2*r,2*r);
 ctx.restore();
});

DAWN_CREW.push([DR_CH,'Chopper',L2('Médico','Doctor')]);
SYRUP_ALLIES[DR_CH]=[47200,4250,66];
CREW_TECH_COLORS.hoof='#8ad9dc';
CREW_TECHNIQUES[DR_CH]=[
 ['Heavy Point · Golpe pesado','Heavy Point · Heavy Strike',68,1,1.52,3.1,'hoof'],
 ['Horn Point · Embestida','Horn Point · Antler Rush',89,2,1.56,4.3,'hoof'],
 ['Arm Point · Estampida de pezuñas','Arm Point · Hoof Stampede',58,3,1.74,5.3,'hoof'],
 ['Guard Point · Guardia de pelaje','Guard Point · Fur Guard',52,1,1.28,4.1,'hoof']
];
const DR_LUF_MOVES=[
 ['Gomu Gomu no Stamp','Gum-Gum Stamp',96,1,1.90,4.8,'axe'],
 ['Gomu Gomu no Rocket','Gum-Gum Rocket',126,1,1.93,5.5,'rubber']
];
CREW_TECHNIQUES[DR_LUF].push(...DR_LUF_MOVES);
hookAround('npcAtlas',(next,id)=>{
 if(id===DR_LUF&&G.P?.drumLuffyCoat&&DR_ASSET.luffy)return drAtlas('luffy');
 if(id===BAR_SANJI&&drOnFoot()&&DR_ASSET.cast)return drAtlas('sanji');
 return next(id);
});
function drCoatCrew(){
 for(const e of G.ents)if((e.id===DR_LUF||e.id===BAR_SANJI)&&e.dawnCrew){
  const coat=e.id===DR_LUF?!!(G.P.drumLuffyCoat&&DR_ASSET.luffy):!!(drOnFoot()&&DR_ASSET.cast);
  if(coat!==!!e.drumCoat){e.drumCoat=coat;e.atlas=npcAtlas(e.id);}
 }
}
hookAfter('crewTechniqueAttack',(ok,M,e,m)=>{
 if(!ok||e.id!==DR_CH)return ok;
 const index=e.crewPose?.index;
 if(DR_ASSET.forms&&Number.isInteger(index)){
  e.drumForm=index;e.atlas=drAtlas('form'+index);
 }
 addFx({type:'drumArt',row:3,x:index===3?e.x:m.x,y:index===3?e.y:m.y,r:33,dur:.65});
 if(index===3){
  const P=G.P,shield=Math.round(P.S.maxhp*.06);
  if(dist2(P.x,P.y,e.x,e.y)<85**2)P.shield=Math.max(P.shield||0,shield);
 }
 return ok;
});
DLG_HOOKS.push((npc,opts)=>{
 if(G.map?.id===GL_ID&&npc.dawnCrew&&CREW_TECHNIQUES[npc.id])opts.push({
  label:L2('Técnicas de combate','Combat techniques'),icon:['sword'],fn:()=>crewTechniqueMenu(npc)});
});

const DR_SETS={
 53:{lv:650,n:L2('Guardia de Dalton','Dalton’s Guard'),m:SY.verde,s:SY.crema,boss:'dr_chessmarimo'},
 54:{lv:700,n:L2('Bastión de Drum','Drum Bastion'),m:SY.blanco,s:SY.morado,boss:'dr_wapol'}
};
function drArmorTalk(){
 const sets=Object.entries(DR_SETS).map(([tier,armor])=>{
  const ids=DR_ARM_PARTS.map(([key])=>'dr_'+key+tier);
  const owned=ids.filter(id=>drOwned(G.P,id)).length;
  const source=armor.n+' · '+L2('nivel ','level ')+armor.lv+' · '+BOSSES[armor.boss].n+' · '+owned+'/4';
  const pieces=ids.map(id=>{
   const item=ITEMS[id],obtained=drOwned(G.P,id),wins=G.P.drumPity?.[id]||0;
   const status=obtained?L2('Obtenida','Collected'):L2('Garantía en ','Guaranteed in ')+Math.max(1,12-wins);
   return '<div>'+iconHTML(item.icon,18)+' '+esc(item.n.split(' · ')[0])+' · '+esc(status)+'</div>';
  }).join('');
  return '<div class="frame"><b>'+esc(source)+'</b>'+pieces+'</div>';
 });
 xMsg(L2('Armaduras de Drum','Drum armor'),sets.join('')+'<p>'+L2(
  '17 % por pieza. Las piezas llegan a Inventario → Equipo.',
  '17% per piece. Find the pieces under Inventory → Gear.')+'</p>');
}
const DR_ARM_PARTS=[['h','head',.45,1.5],['b','body',1,3.5],['l','legs',.60,2],['f','feet',.35,0]];
fitKind('body','drum_coat',(p,a,s)=>{
 const {tx0,tw,torsoTop:y,th,up,side,cx}=a,base=s.m,fur=s.s;
 p.hl(tx0,y,tw,fur[3]);p.hl(tx0+1,y+1,tw-2,fur[2]);
 p.hl(tx0,y+th-2,tw,fur[2]);p.hl(tx0+1,y+th-1,tw-2,fur[3]);
 for(let i=3;i<th-2;i+=3)p.set(side?tx0+tw-3:cx,y+i,up?base[1]:fur[4]);
});
const DR_LOOT=Object.fromEntries(DR_FOES.map(([id])=>[id,[]])),DR_SOURCE=new Map();
function drDrop(boss,id,ch,pity){
 const row={id,ch,pity};DR_LOOT[boss].push(row);DR_SOURCE.set(id,{boss,row});
}
for(const [tier,s] of Object.entries(DR_SETS)){
 const t=+tier;
 TIER[t]={k:'drum'+t,m:s.n,f:s.n,mp:s.n,fp:s.n,lv:s.lv,p:t};TIERP[t]=s.m;
 const names=[L2('Capucha','Hood'),L2('Abrigo','Coat'),L2('Pantalones','Trousers'),L2('Botas','Boots')];
 DR_ARM_PARTS.forEach(([key,slot,dm,hm],i)=>{
  const id='dr_'+key+t;
  it(id,{n:names[i]+' · '+s.n,t:'armor',slot,lv:s.lv,tier:t,def:Math.round((3+s.lv*1.4+t*2)*dm*1.05),
   hpB:Math.round(s.lv*hm*1.05),spdB:hm?0:12,price:180000,icon:['drum_armor',t,i],rar:5,
   d:L2('Protección de invierno para todas las clases. Botín de ','Winter armour for every class. Dropped by ')+BOSSES[s.boss].n+'.'});
  drDrop(s.boss,id,.17,12);
 });
}
hookAround('gearVis',(next,cls,slot,t)=>{
 const s=DR_SETS[t];if(!s||slot==='weapon')return next(cls,slot,t);
 return {t,m:s.m,s:s.s,...({head:{k:'of_headwrap',cover:'hat'},body:{k:'drum_coat'},legs:{k:'rm_pantalon'},feet:{k:'boots'}}[slot]||{})};
});
hookAfter('cleanGear',(out,g)=>{
 if(g)for(const [,slot] of DR_ARM_PARTS)if(DR_SETS[g[slot]])out[slot]=+g[slot];
 return out;
});
hookAfter('fitItems',(out,only)=>{
 for(const t of Object.keys(DR_SETS))for(const cls of AP_CLASSES)for(const [,slot] of DR_ARM_PARTS){
  const id=cls+':'+slot+':'+t;if(!only||id.includes(only))out.push({id,kind:'gear',cls,slot,t:+t});
 }return out;
});
hookAround('genIcon',(next,spec)=>{
 if(spec[0]!=='drum_armor')return next(spec);
 const [_,tier,i]=spec,s=DR_SETS[tier],p=new Pix(16,16),base=s.m,fur=s.s;
 const paths=[
  [[3,11],[3,6],[6,2],[10,2],[13,6],[13,11],[10,14],[6,14]],
  [[3,4],[6,2],[10,2],[13,4],[15,9],[12,11],[11,8],[11,14],[5,14],[5,8],[4,11],[1,9]],
  [[4,2],[12,2],[13,15],[9,15],[8,7],[7,15],[3,15]],
  [[3,3],[7,3],[7,11],[8,13],[2,14],[2,11],[3,9]]
 ];
 p.poly(paths[i],base[2]);
 if(i===3){p.rect(10,3,3,9,base[2]);p.rect(9,11,6,3,base[2]);}
 p.hl(5,i===0?7:4,6,fur[3]);p.hl(4,13,8,base[1]);p.outline(OUTL);
 return p;
});
for(const [boss,id,name,slot,k,m,s] of [
 ['dr_lapahn','capucha',L2('Capucha de Lapahn','Lapahn Hood'),'head','of_headwrap',SY.blanco,SY.celeste],
 ['dr_chess','capucha_chess',L2('Capucha de Chess','Chess Hood'),'head','of_headwrap',SY.verde,SY.celeste],
 ['dr_kuromarimo','abrigo',L2('Abrigo de Kuromarimo','Kuromarimo Coat'),'body','drum_coat',SY.oro,SY.crema],
 ['dr_chessmarimo','uniforme',L2('Uniforme de Dalton','Dalton Uniform'),'body','drum_coat',SY.verde,SY.crema],
 ['dr_wapol','manto',L2('Manto de Wapol','Wapol Mantle'),'back','cape',SY.blanco,SY.morado]
]){
 const cos='c_dr_'+id,item='cosi_'+cos,src=DRUM+' · '+BOSSES[boss].n;
 cosm(cos,name,slot,()=>({k,m,s,cover:slot==='head'?'hat':undefined,o:m,i:s,tr:SY.crema}),{src});
 it(item,{n:name,t:'cos',cos,price:23000,icon:['hanger'],rar:4,d:src});
 drDrop(boss,item,.22,8);DR_SOURCE.set(cos,DR_SOURCE.get(item));
}
function drOwned(P,id){return ITEMS[id].cos?P.wardrobe?.includes(ITEMS[id].cos):countItem(id)>0||Object.values(P.equip).some(e=>e?.id===id);}
function drGiveLoot(m){
 const P=G.P,counts=P.drumPity||(P.drumPity={});
 for(const {id,ch,pity} of DR_LOOT[m.mid]){
  if(drOwned(P,id))continue;
  const n=counts[id]=Math.min(pity,(counts[id]|0)+1);
  if(n<pity&&Math.random()>=Math.min(1,ch*dropEventMul()))continue;
  if(giveItem(id,1,true)){delete counts[id];lootFx(m.x,m.y,id);}
 }
 markDirty(true);
}
for(const [boss,rows] of Object.entries(DR_LOOT))BOSS_EXTRA[boss]=()=>rows.map(({id,ch,pity})=>[id,ch,
 L2('seguro en ','guaranteed in ')+Math.max(1,pity-(G.P.drumPity?.[id]||0))]);
hookAround('itemSources',(next,id)=>{
 const d=DR_SOURCE.get(id);if(!d)return next(id);
 const at=DR_FOES.find(([key])=>key===d.boss)[6];
 return [[DRUM+' · '+BOSSES[d.boss].n+' · '+Math.round(d.row.ch*100)+'% · '+L2('máximo ','at most ')+d.row.pity,{loc:at,m:GL_ID,t:DRUM}]];
});
GSIS.unshift(['drum','❄ '+DRUM,()=>[
 L2('Grand Line · Atraca a nivel 650 y habla con Dalton. Vuelve a hablarle para repetir. El poder de tripulación solo aumenta la primera vez.','Grand Line · Land at level 650 and talk to Dalton. Talk to him again to replay. Crew power only grows on the first clear.'),
 L2('Guardia de Dalton (650): Chessmarimo. Bastión de Drum (700): Wapol. Revisa Inventario → Equipo al recoger las piezas o pregúntale a Dalton por tu colección.','Dalton’s Guard (650): Chessmarimo. Drum Bastion (700): Wapol. Check Inventory → Gear after looting pieces or ask Dalton about your collection.'),
 ...DR_FOES.map(([id,name,lv,,,,,attack])=>name+' · '+lv+' · '+attack+' — '+DR_LOOT[id].map(({id,ch,pity})=>ITEMS[id].n+' '+Math.round(ch*100)+'% / '+pity).join(', ')),
 L2('Tras la recuperación de Nami, habla con Chopper en el castillo para reclutarlo. En Tripulación puedes elegirlo para bajar a tierra.','After Nami recovers, talk to Chopper in the castle to recruit him. Select him in Crew to go ashore.'),
 L2('Después de vencer a Wapol, habla con Luffy a bordo del Going Merry y pídele el Abrigo de Luffy · Drum. Lo recibes directamente en Armario → Torso.','After defeating Wapol, talk to Luffy aboard the Going Merry and ask him for Luffy’s Drum Coat. It goes straight to Wardrobe → Torso.')
],()=>({loc:DRUM_MOOR,m:GL_ID,t:DRUM})]);
for(const [key,src] of Object.entries(DR_IMAGE))a47Load(src,im=>{
 DR_ASSET[key]=im;
 if(key==='cast'||key==='chopper'||key==='luffy'||key==='forms'){
  DR_ASSET.cache.clear();
  for(const e of G.ents){
   if(e.id?.startsWith('dr_')&&NPCS[e.id])e.atlas=npcAtlas(e.id);
   if(e.def?.art?.[0]==='drum_actor')e.atlas=drAtlas(e.def.art[1]);
  }
 }
});

WORLD_DRAW.push((cx,cy)=>{
 const p=G.P;
 if(!G.map?.drum||!p||!drInBounds(p.x>>4,p.y>>4))return;
 ctx.save();ctx.globalAlpha=.59;ctx.fillStyle='#f5fbff';
 const after=(p.drumRuns||0)>0;if(after)ctx.fillStyle='#f0bccc';
 for(let i=0;i<46;i++){
  const x=((i*131+G.t*(14+i%16)-cx)%VW+VW)%VW;
  const y=((i*73+G.t*(19+i%9)-cy)%VH+VH)%VH;
  ctx.fillRect(x,y,i%4===0?2:1,i%4===0?2:1);
 }
 ctx.restore();
});
