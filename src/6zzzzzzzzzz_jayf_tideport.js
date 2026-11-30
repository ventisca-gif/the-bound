// Puerto del Revés: walk the low streets, then sail or take the raised roofs at high tide.
const EXP_TIDE_ID='puerto_reves', EXP_TIDE_TITLE=L2('Puerto del Revés','Inside-Out Port');
const EXP_TIDE_SEA=[641,172], EXP_TIDE_ENTRY=[16,47], EXP_TIDE_BERTH=[22,47];
const EXP_TIDE_WEST=[33,46], EXP_TIDE_EAST=[72,46], EXP_TIDE_ROOF=[69,34];
const EXP_TIDE_CHANNEL=[36,42,69,49];
SAVEKEYS.push('expTideStay');
function makeTidePort(){
 if(G.maps[EXP_TIDE_ID])return G.maps[EXP_TIDE_ID];
 const w=96,h=72,N=w*h;
 const M={id:EXP_TIDE_ID,w,h,I:(x,y)=>y*w+x,ter:new Uint8Array(N),lvl:new Uint8Array(N),
  reg:new Uint8Array(N),flags:new Uint8Array(N),chunks:new Map(),tidePort:true,dawn:1,overviewMinimap:true,
  music:'town',dark:0,camps:[],bossAt:[],halos:[],temples:[],exit:{x:-9,y:-9},dawnData:{pois:[]}};
 initMapObjs(M);
 skyjLand(M,[16,16,88,64],52,41,31,23,T.SAND,T.GRASS);
 skyjSetRoad(M,[EXP_TIDE_BERTH,[36,46],[51,46],[72,46],[73,34],[62,34],[63,40],[35,40],[32,46]],T.COBBLE);
 rectTer(M,22,45,28,49,T.PLANK);
 rectTer(M,34,39,72,41,T.COBBLE);
 rectTer(M,38,32,73,34,T.BRIDGE);
 rectTer(M,70,34,73,46,T.BRIDGE);
 rectTer(M,33,34,36,46,T.BRIDGE);
 rectTer(M,33,33,39,35,T.BRIDGE);
 for(const [x,y] of [[39,28],[49,27],[58,28],[67,27],[44,53],[55,55],[64,52]])
  addBuilding(M,x,y,6,5,{style:'puerto',roof:'blue',box:true});
 const [a,b,c,d]=EXP_TIDE_CHANNEL;
 rectTer(M,a,b,c,d,T.COBBLE);
 for(let y=32;y<=40;y++)M.ter[M.I(64,y)]=T.PLANK;
 M.expTide=false;M.expNextTide=G.t+105;
 M.drawMissingChunk=(g,cx,cy,ox,oy)=>{
  for(let y=cy*CH;y<Math.min(M.h,(cy+1)*CH);y++)for(let x=cx*CH;x<Math.min(M.w,(cx+1)*CH);x++){
   g.fillStyle=GLP_FAST_TERRAIN[M.ter[M.I(x,y)]]||'#9a8265';
   g.fillRect(x*16-ox,y*16-oy,16,16);
  }
 };
 M.drawExtra=(cx,cy)=>{
  const p=G.P;
  if(p.dawnHelm)dawnShipSprite(cx,cy,dawnSprite('boat'),p.x,p.y+16,p.dir);
 };
 G.maps[M.id]=M;return M;
}
function expSetTide(M,high){
 if(!M.tidePort||high===M.expTide)return;
 M.expTide=high;
 rectTer(M,...EXP_TIDE_CHANNEL,high?T.DEEP:T.COBBLE);
 M.chunks.clear();delete MAP_OV[M.id];
 const p=G.P;
 if(G.map!==M||!p||p.dead)return;
 const tx=p.x>>4,ty=p.y>>4;
 if(p.dawnHelm&&!dawnSurface(M,p.x,p.y,18)){
  p.dawnHelm=null;p.dawnBoat={tidePort:true};
  [p.x,p.y]=dawnPx(EXP_TIDE_WEST);
 }else if(high&&!p.dawnHelm&&M.ter[tileAt(M,tx,ty)]===T.DEEP){
  [p.x,p.y]=dawnPx(tx<52?EXP_TIDE_WEST:EXP_TIDE_EAST);
 }
 const boss=EXP.run?.boss;
 if(high&&EXP.run?.map===M&&boss&&M.ter[tileAt(M,boss.x>>4,boss.y>>4)]===T.DEEP){
  [boss.x,boss.y]=dawnPx(EXP_SITE.tide.at);
 }
 updateCamera(0,true);
}
function expTideShift(M,at){
 if(G.fading)return;
 transition(()=>{
  const p=G.P,[x,y]=dawnPx(at);
  if(!dawnSurface(M,x,y,18))return;
  p.dawnHelm=dawnHelm('skiff',{x,y});p.dawnBoat=null;
  setMap(M,x,y,'right');markDirty(true);
 });
}
function expTideBoat(launch,at,target){
 const p=G.P,M=G.map;
 if(!M.tidePort||!expNear(at,82)||G.fading)return;
 if(launch){
  const [x,y]=dawnPx(target);
  if(!dawnSurface(M,x,y,18))return;
  p.dawnHelm=dawnHelm('skiff',{x,y});p.dawnBoat=null;p.x=x;p.y=y;
 }else {
  p.dawnHelm=null;p.dawnBoat={tidePort:true};[p.x,p.y]=dawnPx(target);
 }
 p.dir='right';updateCamera(0,true);markDirty(true);
}
const EXP_TIDE_WATER_W=[38,46],EXP_TIDE_WATER_E=[67,46];
XACT.exp_tide_enter=[L2('Navegar a Puerto del Revés','Sail to Inside-Out Port'),'ways',()=>expTideShift(makeTidePort(),EXP_TIDE_ENTRY)];
XACT.exp_tide_leave=[L2('Regresar a Grand Line','Return to Grand Line'),'ways',()=>expTideShift(makeGrandLine(),EXP_TIDE_SEA)];
XACT.exp_tide_land=[L2('Desembarcar en el muelle','Land at the pier'),'ways',()=>expTideBoat(false,EXP_TIDE_ENTRY,EXP_TIDE_BERTH)];
XACT.exp_tide_sea=[L2('Embarcar hacia Grand Line','Board for Grand Line'),'ways',()=>expTideBoat(true,EXP_TIDE_BERTH,EXP_TIDE_ENTRY)];
XACT.exp_tide_west=[L2('Tomar la barca por Calle Baja','Take the skiff along Low Street'),'ways',()=>expTideBoat(true,EXP_TIDE_WEST,EXP_TIDE_WATER_W)];
XACT.exp_tide_east=[L2('Embarcar por el este','Board from the east side'),'ways',()=>expTideBoat(true,EXP_TIDE_EAST,EXP_TIDE_WATER_E)];
XACT.exp_tide_ladder=[L2('Amarrar y subir a los tejados','Tie up and climb to the roofs'),'ways',()=>expTideBoat(false,EXP_TIDE_WATER_E,EXP_TIDE_ROOF)];
XACT.exp_tide_away=[L2('Amarrar en el lado oeste','Tie up on the west side'),'ways',()=>expTideBoat(false,EXP_TIDE_WATER_W,EXP_TIDE_WEST)];
XACT.exp_tide_wait=[L2('Esperar el cambio de marea','Wait for the tide to change'),'ways',()=>{
 const M=G.map;if(!M.tidePort||EXP.run||!expNear(EXP_TIDE_BERTH))return;
 expSetTide(M,!M.expTide);M.expNextTide=G.t+105;
 banner(EXP_TIDE_TITLE,M.expTide?L2('Marea alta','High tide'):L2('Marea baja','Low tide'));
}];
function expTideAction(){
 const p=G.P,M=G.map;
 if(p.dead||G.fading)return null;
 if(M?.grandLine&&p.dawnHelm?.kind==='skiff'&&!merryDeck()&&p.lv>=688&&expNear(EXP_TIDE_SEA,85))return 'exp_tide_enter';
 if(!M?.tidePort)return null;
 if(p.dawnHelm){
  if(expNear(EXP_TIDE_ENTRY,35))return 'exp_tide_land';
  if(p.x<15*16&&expNear([11,47],58))return 'exp_tide_leave';
  if(M.expTide&&expNear(EXP_TIDE_WATER_E,50))return 'exp_tide_ladder';
  if(M.expTide&&expNear(EXP_TIDE_WATER_W,45))return 'exp_tide_away';
  return null;
 }
 if(!EXP.run&&expNear(EXP_TIDE_BERTH,26))return 'exp_tide_sea';
 if(!EXP.run&&expNear([25,47],25))return 'exp_tide_wait';
 if(M.expTide&&expNear(EXP_TIDE_WEST,44))return 'exp_tide_west';
 if(M.expTide&&expNear(EXP_TIDE_EAST,44))return 'exp_tide_east';
 return null;
}
hookAround('makeInterior',(next,id)=>id===EXP_TIDE_ID?makeTidePort():next(id));
hookAround('renderChunk',(next,M,cx,cy)=>M.tidePort
 ?finishChunk(M,cx,cy,chunkPixels(mapData(M),cx,cy)):next(M,cx,cy));
hookAround('wpRoute',(next,wp)=>G.map?.tidePort&&wp.m!==EXP_TIDE_ID?EXP_TIDE_BERTH.slice():next(wp));
hookAfter('serializeP',(save,p)=>{
 const trip=p._mbTrip;
 const source=p.map===EXP_TIDE_ID?{x:p.x,y:p.y,h:p.dawnHelm}:p.map==='merry_bajo'&&trip?.m===EXP_TIDE_ID?trip:null;
 if(source)save.expTideStay={x:source.x,y:source.y,helm:source.h,high:!!G.maps[EXP_TIDE_ID]?.expTide};
 else delete save.expTideStay;
 return save;
});
hookAround('selvaRestoreStay',(next,p)=>{
 const s=p.expTideStay;
 if(!s)return next(p);
 const map=makeTidePort();expSetTide(map,!!s.high);
 let x=s.x,y=s.y;
 const tile=tileAt(map,x>>4,y>>4);
 const canSail=s.helm&&dawnSurface(map,x,y,18);
 if(!canSail&&(tile<0||blockedFor(map,x>>4,y>>4,-1)))[x,y]=dawnPx(EXP_TIDE_BERTH);
 p.dawnHelm=canSail?s.helm:null;p.dawnBoat=canSail?null:{tidePort:true};p.inside=null;
 return {map,x,y};
});
MAPW_LIST.push({id:EXP_TIDE_ID,n:EXP_TIDE_TITLE,mk:()=>makeTidePort(),how:L2('Nivel 688. Rumbo al este de Jaya con el Merry.','Level 688. Sail east of Jaya aboard the Merry.')});
hookAfter('otherPOI',(rows,M)=>{
 if(M.grandLine)rows.push({c:'ship',x:EXP_TIDE_SEA[0],y:EXP_TIDE_SEA[1],t:EXP_TIDE_TITLE});
 if(M.tidePort)rows.push({c:'ship',x:22,y:47,t:L2('Muelle de las mareas','Tide Pier')},
  {c:'boss',x:65,y:40,t:EXP_SITE.tide.title},{c:'inn',x:69,y:34,t:L2('Pasaje de los tejados','Rooftop Passage')});
 if(M.skypiea&&G.P?.skyjRuns)rows.push({c:'boss',x:336,y:103,t:EXP_SITE.maxim.title});
 if(M.grandLine&&G.P?.alabastaRuns)rows.push({c:'boss',x:783,y:316,t:EXP_SITE.sand.title});
 return rows;
});
V33_TICKS.push(()=>{
 const M=G.map;
 if(M?.tidePort&&!EXP.run&&!G.fading&&G.t>M.expNextTide){
  expSetTide(M,!M.expTide);M.expNextTide=G.t+105;
  banner(EXP_TIDE_TITLE,M.expTide?L2('Marea alta','High tide'):L2('Marea baja','Low tide'));
 }
});
WORLD_DRAW.push((cx,cy)=>{
 const p=G.P,M=G.map;
 if(!p)return;
 const bell=M.skypiea&&p.expBell==='plaza'?EXP_REBUILD:M.id==='merry_bajo'&&p.expBell==='merry'?[19,10]:null;
 if(bell){
  const [x,y]=dawnPx(bell);
  if(x>=cx-75&&x<=cx+VW+75&&y>=cy-75&&y<=cy+VH+75){
   skyjProp(ctx,'shandoraBell',x-cx,y-cy,p.expBell==='merry'?47:83);
   if(p.expBell==='plaza'){
    for(let i=0;i<8;i++)ctx.drawImage(textSprite(i%2?'♪':'♫','#ffdb85'),
     x-cx+Math.cos(G.t+i*2)*56,y-cy-83+Math.sin(G.t*1.6+i*1.4)*18);
   }
  }
 }
 if(M.skypiea&&EXP.run?.key==='maxim'){
  const [x,y]=dawnPx(EXP_SITE.maxim.at),lift=Math.sin(G.t*2.8)*17;
  ctx.save();ctx.strokeStyle='#e6be69';ctx.lineWidth=3;
  for(const n of [-94,98]){ctx.beginPath();ctx.moveTo(x-cx-176,y-cy+n-lift);ctx.lineTo(x-cx+176,y-cy+n+lift);ctx.stroke();}
  ctx.restore();
 }
 if(M.skypiea&&EXP.run?.key==='maxim'&&EXP.run.session)for(const [i,at] of EXP_CONDUCTORS.entries()){
  const [x,y]=dawnPx(at),off=EXP.run.conductors[i]>G.t;
  ctx.fillStyle='#2c415b';ctx.fillRect(x-cx-6,y-cy-22,12,23);
  ctx.fillStyle=off?'#a4fac3':'#b8deff';ctx.fillRect(x-cx-4,y-cy-28,8,8);
  ctx.drawImage(textSprite(off?'✓':'⚡',off?'#ade9bd':'#d4f1ff'),x-cx-8,y-cy-46);
 }
 if(M.tidePort&&p.dawnHelm&&p.x>18*16&&M.expTide){
  ctx.drawImage(textSprite(L2('Marea alta','High tide'),'#aeefff'),Math.round(p.x-cx-31),Math.round(p.y-cy-62));
 }
 if(M.grandLine&&p.dawnHelm&&p.lv>=688){
  const [x,y]=dawnPx(EXP_TIDE_SEA);
  if(x>=cx-90&&x<=cx+VW+90&&y>=cy-90&&y<=cy+VH+90){
   ctx.strokeStyle='#79dbd6';ctx.beginPath();ctx.ellipse(x-cx,y-cy,22,11,0,0,7);ctx.stroke();
   ctx.drawImage(textSprite(EXP_TIDE_TITLE,'#e3f7a8'),x-cx-52,y-cy-42);
  }
 }
 if(M.grandLine&&EXP.run?.sand?.end>G.t){
  const {x,y}=EXP.run.sand;
  ctx.fillStyle='#d8ae6e88';ctx.beginPath();ctx.ellipse(x-cx,y-cy,52,29,0,0,7);ctx.fill();
  ctx.strokeStyle='#f4c480';ctx.lineWidth=2;ctx.stroke();
 }
});

const EXP_ROOF_STORE='reves_almacen',EXP_ROOF_ENTRY=[69,34],EXP_STORE_EXIT=[9,11];
function expRoofStore(){
 if(G.maps[EXP_ROOF_STORE])return G.maps[EXP_ROOF_STORE];
 const w=19,h=14,N=w*h,id=EXP_ROOF_STORE;
 const M={id,w,h,I:(x,y)=>y*w+x,ter:new Uint8Array(N).fill(T.IWALL),lvl:new Uint8Array(N),reg:new Uint8Array(N),flags:new Uint8Array(N),
 chunks:new Map(),music:'town',dark:.2,camps:[],bossAt:[],halos:[],temples:[],exit:{x:-9,y:-9}};
 initMapObjs(M);rectTer(M,1,2,w-2,h-2,T.FLOOR);
 for(const [x,y] of [[3,4],[5,4],[14,4],[16,5]])addObj(M,'barrel',x,y);
 G.maps[id]=M;return M;
}
function expRoofAction(){
 if(G.P.dead||G.fading||G.P.dawnHelm||EXP.run)return null;
 if(G.map.tidePort&&G.map.expTide&&expNear(EXP_ROOF_ENTRY,42))return 'exp_roof_store';
 if(G.map.id===EXP_ROOF_STORE&&expNear(EXP_STORE_EXIT,47))return 'exp_roof_return';
 return null;
}
XACT.exp_roof_store=[L2('Entrar al almacén por el tejado','Enter the warehouse from the roof'),'ways',()=>{
 if(expRoofAction()!=='exp_roof_store')return;
 transition(()=>{setMap(expRoofStore(),...dawnPx(EXP_STORE_EXIT),'up');markDirty(true);});
}];
XACT.exp_roof_return=[L2('Volver al tejado','Return to the roof'),'ways',()=>{
 if(expRoofAction()!=='exp_roof_return')return;
 transition(()=>{
  G.P.dawnBoat={tidePort:true};setMap(makeTidePort(),...dawnPx(EXP_ROOF_ENTRY),'down');markDirty(true);
 });
}];
hookAround('makeInterior',(next,id)=>id===EXP_ROOF_STORE?expRoofStore():next(id));
hookAfter('serializeP',(save,p)=>{
 if(p.map===EXP_ROOF_STORE){
  const [x,y]=dawnPx(EXP_ROOF_ENTRY);save.expTideStay={x,y,helm:null,high:true};
 }
});

const EXP_GUIDE=()=>[
 L2('Tras Skypiea: inicia El dial perdido con Usopp y La inscripción de Shandora con Robin, a bordo del Merry. Puedes elegir el apoyo que quieres llevar.','After Skypiea, start The Missing Dial with Usopp and Shandora’s Inscription with Robin aboard the Merry. Choose which support to take ashore.'),
 L2('Conis marca la revancha del Maxim y te deja elegir dónde recordar la campana. Vivi marca el Asedio de arena después de Alabasta.','Conis marks the Maxim rematch and lets you choose where to remember the bell. Vivi marks Sand Siege after Alabasta.'),
 L2('En grupo, inicia el Maxim como líder. El compañero se une allí y puede apagar cualquiera de los conductores durante nueve segundos.','In a party, the leader starts Maxim. Teammates join there and can disable either conductor for nine seconds.'),
 L2('El rival de Mock Town observa tus ataques. Puerto del Revés está al este de Jaya. En el muelle puedes esperar el cambio de marea.','The Mock Town rival observes your attacks. Inside-Out Port is east of Jaya. Wait at the pier for the tide to change.')
];
GSIS.unshift(['exp702',L2('Expediciones del Merry','Merry expeditions'),EXP_GUIDE,()=>({m:GL_ID,loc:EXP_TIDE_SEA,t:EXP_TIDE_TITLE})]);
LUPA_DAWN.push(['exp702',()=>L2('Expediciones del Merry','Merry expeditions'),EXP_GUIDE,()=>({m:GL_ID,loc:EXP_TIDE_SEA,t:EXP_TIDE_TITLE})]);
