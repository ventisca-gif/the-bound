// Jaya and Skypiea are regional maps of the Dawn crossover.
const SKYJ_ID='skypiea', SKYJ_LEVEL=680;
const JAYA_BOX=[302,98,560,245], JAYA_PIER=[320,179], JAYA_MOOR=[309,179], JAYA_STREAM=[575,153];
const SKYJ_ENTRY=[39,145], SKYJ_GATE=[74,145], SKYJ_MOOR=[113,145], SKYJ_PIER=[125,145];
const SKYJ_STAGES=[
 ['bellamy','Bellamy',680,[353,164],['spring','springRing']],
 ['satori','Satori',682,[173,148],['orbs','impact']],
 ['shura','Shura',683,[205,117],['flame','rope']],
 ['gedatsu','Gedatsu',684,[210,176],['cloud','impact']],
 ['ohm','Ohm',685,[256,157],['iron','ironRing']],
 ['wyper','Wyper',686,[268,112],['impact','cloud']],
 ['enel','Enel · Maxim',688,[321,111],['bolt','dragon','staff']],
 ['enelFinal','Enel · Amaru',690,[359,91],['amaruPalm','amaruStorm','raigo']]
];
const SKYJ_CAST={
 cricket:['Mont Blanc Cricket','m',HAIRS.rubio,SY.verde,'guard',426,179],
 masira:['Masira','m',HAIRS.negro,SY.morado,'guard',401,186],
 shoujou:['Shoujou','m',HAIRS.verde,SY.oro,'guard',411,173],
 amazon:['Amazon','f',HAIRS.blanco,SY.crema,'robe',78,152],
 conis:['Conis','f',HAIRS.rubio,SY.rosa||SY.morado,'robe',137,150],
 pagaya:['Pagaya','m',HAIRS.blanco,SY.celeste,'robe',141,155],
 ganfall:['Gan Fall','m',HAIRS.blanco,SY.gris||SY.marino,'guard',160,145],
 aisa:['Aisa','f',HAIRS.negro,SY.oro,'robe',226,152],
 noland:['Guía de Shandora','f',HAIRS.negro,SY.verde,'robe',283,146],
 pirate:['Pirata de Mock Town','m',HAIRS.negro,SY.marino,'guard',343,169],
 beret:['Boina Blanca','m',HAIRS.rubio,SY.blanco,'guard',143,143],
 angel:['Vecina de Angel Island','f',HAIRS.rubio,SY.celeste,'robe',151,157]
};
const skyjBoss=id=>'skyj_boss_'+id;
const SKYJ_RUN={active:null};
SAVEKEYS.push('skyjRuns','skyjQuest','skyjPity','skyjStay');
CREW_POW_ARCS.push(['skypiea','Skypiea',p=>p.skyjRuns||0]);
const skyjOnJaya=(p=G.P,M=G.map)=>!!(M?.jaya&&p?.dawnBoat?.jaya&&!p.dawnHelm&&!p.dead);
const skyjOnIsland=(p=G.P,M=G.map)=>!!(M?.skypiea&&p?.dawnBoat?.skypiea&&!p.dawnHelm&&!p.dead);
function skyjLand(M,box,cx,cy,rx,ry,edge,ground){
 for(let y=box[1];y<=box[3];y++)for(let x=box[0];x<=box[2];x++){
  const d=Math.hypot((x-cx)/rx,(y-cy)/ry),r=1+.045*Math.sin(x*.22+y*.17);
  if(d<r)M.ter[M.I(x,y)]=d>r-.065?edge:ground;
 }
}
function skyjSetRoad(M,points,t){
 for(let i=1;i<points.length;i++){
  const [ax,ay]=points[i-1],[bx,by]=points[i],n=Math.max(Math.abs(ax-bx),Math.abs(ay-by));
  for(let j=0;j<=n;j++){
   const x=Math.round(ax+(bx-ax)*j/n),y=Math.round(ay+(by-ay)*j/n);
   rectTer(M,x-2,y-2,x+2,y+2,t);
  }
 }
}
function jayaPopulate(M){
 M.jaya=true;
 skyjLand(M,JAYA_BOX,432,172,117,68,T.SAND,T.GRASS);
 for(let y=108;y<=157;y++)for(let x=490;x<=552;x++)
  if(Math.hypot((x-542)/43,(y-112)/36)<1)M.ter[M.I(x,y)]=T.DEEP;
 skyjSetRoad(M,[JAYA_PIER,[346,178],[353,164],[386,175],[426,179],[464,170]],T.DIRT);
 rectTer(M,318,177,331,181,T.PLANK);
 for(const [x,y] of [[335,167],[344,157],[362,175],[367,158],[424,169],[444,172]])
  addBuilding(M,x,y,8,5,{style:'puerto',roof:'slate',box:true});
 for(let y=116;y<226;y+=4)for(let x=328;x<530;x+=4)
  if(M.ter[M.I(x,y)]===T.GRASS&&M.objAt[M.I(x,y)]<0&&hash2(x,y,78)>.88)addObj(M,'tree',x,y,{sp:'palma',solid:false});
 M.npcDefs??=[];
 for(const id of ['cricket','masira','shoujou','pirate']){
  const [,,,,x,y]=SKYJ_CAST[id];M.npcDefs.push({id:'skyj_'+id,x,y,face:'down'});
 }
}
function makeSkypiea(){
 if(G.maps[SKYJ_ID])return G.maps[SKYJ_ID];
 const w=396,h=250,N=w*h;
 const M={id:SKYJ_ID,w,h,I:(x,y)=>y*w+x,ter:new Uint8Array(N).fill(T.DEEP),lvl:new Uint8Array(N),
  reg:new Uint8Array(N),flags:new Uint8Array(N),chunks:new Map(),skypiea:true,dawn:1,overviewMinimap:true,
  dark:0,music:'town',camps:[],bossAt:[],halos:[],temples:[],exit:{x:-9,y:-9},npcDefs:[],dawnData:{pois:[]}};
 initMapObjs(M);
 skyjLand(M,[121,113,177,183],149,148,27,34,T.SNOW,T.SNOW);
 skyjLand(M,[162,79,302,203],232,140,69,60,T.SNOW,T.GRASS);
 skyjLand(M,[292,62,380,146],336,104,42,37,T.SNOW,T.COBBLE);
 skyjSetRoad(M,[SKYJ_PIER,[149,145],[173,148],[205,117],[210,176],[256,157],[268,112],[283,146],[321,111],[359,91]],T.COBBLE);
 for(let y=78;y<=122;y++)for(let x=303;x<=375;x++){
  const d=Math.hypot((x-340)/38,(y-100)/22);
  if(d<1&&M.ter[M.I(x,y)]!==T.DEEP)M.ter[M.I(x,y)]=d>.90?T.COBBLE:T.PLANK;
 }
 rectTer(M,121,143,131,147,T.PLANK);
 rectTer(M,67,154,81,157,T.SNOW);
 rectTer(M,75,151,81,155,T.PLANK);
 for(const [x,y] of [[135,138],[146,135],[157,154],[137,161],[244,143],[266,148],[278,139],[310,103]])
  addBuilding(M,x,y,7,5,{style:'inn',roof:'blue',box:true});
 for(let y=87;y<=196;y+=5)for(let x=168;x<=299;x+=5)
  if(M.ter[M.I(x,y)]===T.GRASS&&M.objAt[M.I(x,y)]<0&&hash2(x,y,147)>.87)addObj(M,'tree',x,y,{sp:'palma',solid:false});
 for(const id of ['amazon','conis','pagaya','ganfall','aisa','noland','beret','angel']){
  const [,,,,x,y]=SKYJ_CAST[id];M.npcDefs.push({id:'skyj_'+id,x,y,face:'down'});
 }
 M.drawMissingChunk=(g,cx,cy,ox,oy)=>{
  for(let ty=cy*CH;ty<Math.min((cy+1)*CH,M.h);ty++)for(let tx=cx*CH;tx<Math.min((cx+1)*CH,M.w);tx++){
   const t=M.ter[M.I(tx,ty)];
   g.fillStyle=t===T.DEEP?'#b6e5f4':t===T.SNOW?'#dceef7':GLP_FAST_TERRAIN[t]||'#95b88c';
   g.fillRect(tx*16-ox,ty*16-oy,16,16);
  }
 };
 M.drawExtra=(cx,cy)=>{const P=G.P;if(P.dawnHelm)dawnShipSprite(cx,cy,dawnMerrySprite()||dawnSprite('boat'),P.x,P.y+16,P.dir);};
 G.maps[SKYJ_ID]=M;
 return M;
}
MAPC.skypiea=['Skypiea','Skypiea','#a5ddf2','ship'];
MAPW_LIST.push({id:SKYJ_ID,n:'Skypiea · Mar Blanco',mk:()=>makeSkypiea(),
 how:L2('Nivel 680. Habla con Cricket en Jaya y navega con el Merry hasta la corriente ascendente.','Level 680. Talk to Cricket on Jaya and sail the Merry into the Knock Up Stream.')});
hookAround('makeInterior',(next,id)=>id===SKYJ_ID?makeSkypiea():next(id));
hookAfter('otherPOI',(out,M)=>{
 if(M.jaya)out.push({c:'ship',x:JAYA_MOOR[0],y:JAYA_MOOR[1],t:'Jaya · Mock Town'},
  {c:'inn',x:426,y:179,t:'Mont Blanc Cricket'},{c:'ship',x:JAYA_STREAM[0],y:JAYA_STREAM[1],t:L2('Corriente ascendente del Merry','Merry’s Knock Up Stream')});
 if(M.skypiea)out.push({c:'ship',x:74,y:145,t:L2('Puerta del Cielo','Heaven’s Gate')},
  {c:'ship',x:113,y:145,t:'Angel Island'},{c:'inn',x:173,y:148,t:'Upper Yard'},{c:'inn',x:283,y:146,t:'Shandora'},
  {c:'boss',x:359,y:91,t:'Enel · Amaru (690)'});
 return out;
});
hookAround('mapOverview',(next,M)=>{
 if(!M.skypiea)return next(M);
 if(MAP_OV[M.id])return MAP_OV[M.id].c;
 const c=next(M),g=c.getContext('2d'),im=g.getImageData(0,0,c.width,c.height),p=new Uint32Array(im.data.buffer);
 for(let i=0;i<p.length;i++)if(M.ter[i]===T.DEEP)p[i]=C('#9ad8ef');
 g.putImageData(im,0,0);return c;
});
hookAround('wpRoute',(next,wp)=>{
 if(G.map?.skypiea&&wp.m!==SKYJ_ID)return SKYJ_MOOR.slice();
 return next(wp);
});
function skyjShift(M,at){
 const p=G.P,old=G.map,helm=p.dawnHelm;
 if(!helm||helm.kind!=='skiff')return;
 const [x,y]=dawnPx(at);
 if(!dawnSurface(M,x,y,18))return;
 p.dawnBoat=null;
 if(setMap(M,x,y,'right')===false)return;
 if(old.skypiea)glpClearCrew(old);
 markDirty(true);
}
function skyjDockKey(){
 const p=G.P,M=G.map;
 if(!p||p.dead||G.fading||merryDeck())return null;
 if(p.dawnHelm?.kind==='skiff'){
  if(M?.jaya&&conomiNear(p,JAYA_MOOR,68))return p.lv>=SKYJ_LEVEL?'jaya_land':'skyj_lock';
  if(M?.jaya&&conomiNear(p,JAYA_STREAM,84)&&p.skyjQuest>=2)return 'skyj_up';
  if(M?.skypiea&&conomiNear(p,SKYJ_GATE,90))return p.skyjQuest>=3?'skyj_exit':'skyj_gate';
  if(M?.skypiea&&p.skyjQuest>=3&&conomiNear(p,SKYJ_MOOR,76))return 'skyj_land';
 }
 if(skyjOnJaya(p,M)&&conomiNear(p,JAYA_PIER,42)&&!SKYJ_RUN.active)return 'jaya_sail';
 if(skyjOnIsland(p,M)&&conomiNear(p,SKYJ_PIER,48)&&!SKYJ_RUN.active)return 'skyj_sail';
 return null;
}
const SKYJ_ACTIONS={
 skyj_lock:[L2('Jaya · Nivel 680','Jaya · Level 680'),()=>toast(L2('Necesitas nivel 680.','Level 680 required.'),'info')],
 jaya_land:[L2('Desembarcar en Jaya','Land on Jaya'),()=>dawnIslandDock(true,'jaya',JAYA_PIER,JAYA_MOOR,'Jaya','Mock Town')],
 jaya_sail:[L2('Volver al Merry','Return to the Merry'),()=>dawnIslandDock(false,'jaya',JAYA_PIER,JAYA_MOOR,'Jaya','')],
 skyj_up:[L2('Subir al cielo con el Merry','Ride into the sky aboard the Merry'),()=>skyjCine('stream',()=>skyjShift(makeSkypiea(),SKYJ_ENTRY))],
 skyj_gate:[L2('Hablar con Amazon · Puerta del Cielo','Talk to Amazon · Heaven’s Gate'),()=>skyjCine('gate',()=>{
  if(!G.map?.skypiea||!G.P.dawnHelm)return;
  G.P.skyjQuest=3;[G.P.x,G.P.y]=dawnPx([87,145]);updateCamera(0,true);markDirty(true);
 })],
 skyj_exit:[L2('Descender por el mar de nubes','Descend through the White Sea'),()=>transition(()=>skyjShift(makeGrandLine(),JAYA_STREAM))],
 skyj_land:[L2('Desembarcar en Angel Island','Land on Angel Island'),()=>dawnIslandDock(true,'skypiea',SKYJ_PIER,SKYJ_MOOR,'Skypiea','Angel Island')],
 skyj_sail:[L2('Volver al Merry','Return to the Merry'),()=>dawnIslandDock(false,'skypiea',SKYJ_PIER,SKYJ_MOOR,'Skypiea','')]
};
for(const [key,[label,act]] of Object.entries(SKYJ_ACTIONS))XACT[key]=[label,'ways',()=>{if(skyjDockKey()===key)act();}];
hookAround('interactTarget',(next,...args)=>{
 const key=skyjDockKey();
 return key?{kind:'xact',label:XACT[key][0],icon:'ways',o:{xact:key}}:next(...args);
});
hookAfter('serializeP',(save,p)=>{
 const trip=p.map==='merry_bajo'&&p._mbTrip?.m===SKYJ_ID?p._mbTrip:null;
 if(trip)save.skyjStay={x:trip.x,y:trip.y,h:trip.h};
 else if(p.map===SKYJ_ID)save.skyjStay={x:p.x,y:p.y,h:p.dawnHelm,b:p.dawnBoat};
 else delete save.skyjStay;
 return save;
});
hookAround('selvaRestoreStay',(next,p)=>{
 const s=p.skyjStay;if(!s)return next(p);
 const map=makeSkypiea();
 p.inside=null;p.dawnHelm=s.h;p.dawnBoat=s.b;
 if(Number.isFinite(s.x)&&Number.isFinite(s.y))return {map,x:s.x,y:s.y};
 const [x,y]=dawnPx(SKYJ_ENTRY);p.dawnHelm=dawnHelm('skiff',null);p.dawnBoat=null;return {map,x,y};
});
for(const [id,[n,g,hair,main,outfit]] of Object.entries(SKYJ_CAST)){
 const winged=!['cricket','masira','shoujou','pirate'].includes(id);
 const look=LK({g,hair,main,outfit,top:{k:outfit==='robe'?'drum_coat':'tunic',m:main,s:SY.crema},
  bot:{k:'rm_pantalon',m:main,s:SY.crema},feet:{k:'boots',m:SY.marino,s:main},back:winged?{k:'wings',o:SY.blanco}:null});
 NPCS['skyj_'+id]={n,title:winged?'Skypiea':'Jaya',look,
  atlas:()=>getAtlas('skyj:'+id,()=>buildAtlas(look,['idle','walk','atk','hurt'],drawHero)),quests:[]};
}
hookAfter('setMap',(_,M)=>{
 if(M!==G.map)return;
 if(!M.skypiea)glpClearCrew(G.maps[SKYJ_ID]);
 if(!M.skypiea&&!M.jaya)return;
 for(const def of M.npcDefs.filter(d=>d.id.startsWith('skyj_')))
  if(!G.ents.some(e=>e.map===M.id&&e.id===def.id&&!e.remove))spawnNPC(def.id,...dawnPx([def.x,def.y]),M.id,{face:def.face});
});
const SKYJ_LINES={
 cricket:L2('El Log Pose apunta hacia arriba. Bellamy se llevó el oro que encontramos. Recuperémoslo y te enseñaré a leer la corriente.','The Log Pose points upward. Bellamy took the gold we found. Help me recover it and I will show you how to read the current.'),
 amazon:L2('Están ante la Puerta del Cielo. Sigan el canal blanco hasta Angel Island.','You are at Heaven’s Gate. Follow the white channel to Angel Island.'),
 conis:L2('Los diales guardan viento, sonido y fuego. En Upper Yard encontrarán los diales de combate de los sacerdotes.','Dials hold wind, sound and fire. In Upper Yard you will encounter the priests’ combat dials.'),
 ganfall:L2('Yo protegía estas rutas. Los sacerdotes hacen de cada camino una prueba.','I used to protect these roads. The priests make a trial out of every path.'),
 aisa:L2('Su Mantra sigue sobre nosotros. Oigo a Enel cerca del arca, entre las ruinas.','His Mantra is still overhead. I hear Enel near the ark, beyond the ruins.'),
 noland:L2('La campana que busca Cricket sigue aquí. Shandora nunca se hundió.','The bell Cricket seeks is still here. Shandora never sank.'),
 pagaya:L2('El canal entre la puerta y el muelle es seguro. Al dejar el barco, sigan el camino de piedra.','The channel from the gate to the pier is safe. On foot, follow the stone road.'),
 masira:L2('Reforzamos el Merry para que aguante la subida.','We reinforced the Merry for the climb.'),
 shoujou:L2('Busca la corriente al este de Jaya cuando Cricket termine.','Look for the stream east of Jaya once Cricket is ready.'),
 pirate:L2('En Mock Town nadie cree en islas en el cielo. Bellamy se ríe de cualquiera que lo diga.','In Mock Town nobody believes in sky islands. Bellamy laughs at anyone who says so.'),
 beret:L2('Los Boinas Blancas vigilamos el Mar Blanco. Paga el peaje en la Puerta del Cielo y no tendrás problemas.','We White Berets patrol the White Sea. Pay the toll at Heaven’s Gate and you will have no trouble.'),
 angel:L2('Bienvenido a Angel Island. Aquí las casas descansan sobre nubes: pisa con calma.','Welcome to Angel Island. The houses here rest on clouds, so step lightly.')
};
for(const [key,line] of Object.entries(SKYJ_LINES))NPCS['skyj_'+key].lines=[line];

const SKYJ_SCENES={
 jaya:['Mock Town',L2('Nami: El Log Pose señala el cielo. Cricket: Primero recuperemos el oro de Bellamy. Después miren la corriente al este.','Nami: The Log Pose points at the sky. Cricket: First get the gold back from Bellamy. Then watch the current to the east.')],
 stream:['Knock Up Stream',L2('Nami: ¡Velas arriba! La ola no es una pared. Es la subida.','Nami: Sails up! That wave is no wall. It is how we get up there.')],
 gate:[L2('Puerta del Cielo','Heaven’s Gate'),L2('Amazon anota el nombre del Merry. Frente al arco se abre el camino al Mar Blanco, hacia las casas de Angel Island.','Amazon records the Merry’s name. The arch opens onto the White Sea and the homes of Angel Island.')],
 trials:['Upper Yard',L2('Conis: Puedo llevar a los vecinos al muelle. Ustedes sigan el camino a las ruinas antes de que los sacerdotes lo cierren.','Conis: I can get the neighbors to the dock. Follow the path to the ruins before the priests close it.')],
 ruins:['Shandora',L2('Robin: Aquí estaba el oro de la ciudad. Wyper: La campana todavía puede sonar. Pero Enel ya está encendiendo el arca.','Robin: This is where the city’s gold was kept. Wyper: The bell can still ring. But Enel is already starting the ark.')],
 rematch:['Maxim',L2('Luffy: ¡Los rayos no me hacen nada! Enel funde el oro, envuelve el brazo de Luffy y eleva el Maxim para preparar el Raigo.','Luffy: Your lightning can’t hurt me! Enel melts the gold, traps Luffy’s arm and lifts the Maxim to prepare Raigo.')],
 bell:[L2('La campana de Shandora','Shandora’s Bell'),L2('Suena la campana. Abajo, Cricket alza la vista. Arriba, la tripulación se reúne en el Merry.','The bell rings. Below, Cricket looks up. Above, the crew reunites on the Merry.')]
};
function skyjCine(key,done){
 const [title,txt]=SKYJ_SCENES[key];
 cinePlay([{s:'skyj_'+key,title,txt}],done);
}
for(const key of Object.keys(SKYJ_SCENES))CN_SC['skyj_'+key]=(g,t)=>{
 const aerial=key!=='jaya',dark=['ruins','rematch'].includes(key);
 cnR(g,dark?'#202941':aerial?'#83cce9':'#568fac',0,0,256,144);
 for(let i=0;i<18;i++){
  const x=((i*37-t*(4+i%3))%280+280)%280-12,y=32+i*13%108;
  cnR(g,dark?'#4d5366':'#effaff',x,y,34+i%5*3,6);
 }
 if(key==='gate')skyjDrawGate(g,132,114,150);
 else if(key==='stream')for(let i=0;i<20;i++)cnR(g,i%3?'#aeebfa':'#f7fdff',87+i*9%82,((i*11-t*55)%134+134)%134,4,26);
 else for(let i=0;i<12;i++)cnR(g,dark?'#737769':'#74957c',i*24,106-i%3*7,23,30);
 const art=key==='rematch'?'enel':key==='jaya'?'bellamy':key==='ruins'?'wyper':null;
 if(art&&SKYJ_IMAGES[art])g.drawImage(SKYJ_IMAGES[art],0,0,192,192,144,29,92,92);
 else{
  const ship=dawnMerrySprite()||dawnSprite('boat');
  const w=ship.c.width,h=ship.c.height,fh=46;
  const y=key==='stream'?108-Math.min(55,t*16):113;
  g.drawImage(ship.c,115-w*fh/h/2,y-fh,w*fh/h,fh);
 }
};
function skyjAim(run){
 const [,name,,point]=SKYJ_STAGES[run.stage],coords=dawnPx(point);
 run.at=freePxNear(run.map,...coords,5)||coords;
 const [x,y]=run.at.map(v=>v>>4);
 G.P.wp={m:run.map.id,x,y,t:name,skyj:true};
 banner(run.stage===0?'Jaya':'Skypiea',name);
}
function skyjEnd(run){
 if(SKYJ_RUN.active!==run)return;
 if(run.boss&&!run.boss.dying)run.boss.remove=true;
 if(G.bossBar===run.boss)showBoss(null);
 if(G.P.wp?.skyj)G.P.wp=null;
 SKYJ_RUN.active=null;
}
function skyjStart(stage,scene){
 if(EXP.run||SKYJ_RUN.active||G.P.lv<SKYJ_LEVEL||!G.P.dawnCrewJoined)return;
 closeDialog();
 const run=SKYJ_RUN.active={map:G.map,owner:G.P,stage,boss:null};
 skyjCine(scene,()=>{if(SKYJ_RUN.active===run)skyjAim(run);});
}
DLG_HOOKS.push((npc,opts)=>{
 const p=G.P,run=SKYJ_RUN.active;
 if(npc.id==='skyj_cricket'&&skyjOnJaya()){
  if(!run&&p.dawnCrewJoined)opts.unshift({label:p.skyjQuest>=2?L2('Revancha contra Bellamy','Rematch Bellamy'):L2('Recuperar el oro de Cricket','Recover Cricket’s gold'),icon:['sword'],fn:()=>skyjStart(0,'jaya')});
  if(p.skyjQuest>=2)opts.push({label:L2('Marcar la corriente ascendente','Mark the Knock Up Stream'),icon:['ways'],fn:()=>setWp({m:GL_ID,loc:JAYA_STREAM,t:L2('Corriente ascendente','Knock Up Stream')})});
 }
 if(npc.id==='skyj_conis'&&skyjOnIsland()&&!run&&p.skyjQuest>=3)opts.unshift({
  label:p.skyjRuns?L2('Repetir las pruebas de Skypiea','Replay the Skypiea trials'):L2('Entrar a Upper Yard','Enter Upper Yard'),icon:['sword'],fn:()=>skyjStart(1,'trials')
 });
 if(['skyj_cricket','skyj_conis'].includes(npc.id)&&run)opts.push({label:L2('Abandonar la expedición','Leave the expedition'),icon:['ways'],fn:()=>{skyjEnd(run);closeDialog();}});
 if(npc.id==='skyj_conis')opts.push({label:L2('Botín de los jefes','Boss loot'),icon:['bag'],fn:()=>xMsg('Skypiea',skyjGuide().map(t=>'<p>'+esc(t)+'</p>').join(''))});
 if(p.skyjRuns&&(npc.aboard||G.map?.merryBajo||npc.dawnCrew)&&[SHELLS_CAST_IDS.luffy,ORANGE_NAMI,AL_ROBIN].includes(npc.id))
  opts.push({label:L2('Recordar la campana de Shandora','Remember Shandora’s bell'),icon:['talk'],fn:()=>typeText(npc.id===AL_ROBIN?SKYJ_LINES.noland:SKYJ_SCENES.bell[1])});
});
V33_TICKS.push(dt=>{
 const run=SKYJ_RUN.active,p=G.P,M=G.map;
 if(skyjOnIsland(p,M)&&p.dawnCrewJoined){
  if(M.glpCrew?.owner!==p){glpClearCrew(M);M.glpCrew={owner:p};}
  dawnCrewFollow(M,p,dt,M.glpCrew,null,run?.boss||EXP.run?.boss,skyjStoryCrew(p,run));
 }else if(M.skypiea)glpClearCrew(M);
 if(!run)return;
 if(run.owner!==p||run.map!==M||!(skyjOnJaya(p,M)||skyjOnIsland(p,M))||run.boss?.remove&&!run.boss.dying){skyjEnd(run);return;}
 if(run.boss||!run.at||dist2(p.x,p.y,...run.at)>106**2)return;
 const [key,,lv]=SKYJ_STAGES[run.stage];
 const m=spawnMob(skyjBoss(key),lv,...run.at,0,null,true);
 Object.assign(m,{state:'fight',cd:1.3,mcd:.85,noLeash:1});
 run.boss=m;run.at=null;p.wp=null;showBoss(m);sfx('boss');
});
hookAfter('killMob',(_,m)=>{
 const run=SKYJ_RUN.active,p=G.P;
 if(run?.boss!==m)return;
 skyjDrops(m);
 run.boss=null;
 if(run.stage===0){
  p.skyjQuest=Math.max(2,p.skyjQuest||0);
  skyjEnd(run);
  setWp({m:GL_ID,loc:JAYA_STREAM,t:L2('Corriente ascendente','Knock Up Stream')});
  markDirty(true);return;
 }
 run.stage++;
 if(run.stage>=SKYJ_STAGES.length){
  p.skyjRuns=(p.skyjRuns||0)+1;skyjEnd(run);markDirty(true);return;
 }
 const scene=run.stage===4?'ohm':run.stage===6?'ruins':run.stage===7?'rematch':null;
 if(scene)skyjCine(scene,()=>{if(SKYJ_RUN.active===run)skyjAim(run);});
 else skyjAim(run);
});
const SKYJ_MOVES={
 spring:[44,.68,1.38,0,false,'#eec77a'],springRing:[62,.89,1.5,2,true,'#f1d29d'],
 orbs:[45,1.09,1.42,2,true,'#d4eaff'],impact:[53,.76,1.58,2,false,'#ffdcba'],
 flame:[65,.93,1.57,1,true,'#ffc276'],rope:[65,1.08,1.47,2,true,'#d2effa'],
 cloud:[51,1.15,1.56,2,true,'#aee7f1'],iron:[56,.7,1.67,1,false,'#c0e9fa'],
 ironRing:[71,1.19,1.53,2,true,'#e2ecf3'],bolt:[60,.88,1.75,0,true,'#7fc7ff'],
 dragon:[77,1.12,1.87,1,true,'#a0e5ff'],staff:[48,.73,1.69,2,false,'#ffd48c'],
 amaruPalm:[60,.76,1.72,2,false,'#a7f0ff'],amaruStorm:[49,1.04,1.53,0,true,'#afcaff'],
 raigo:[106,1.65,2.05,3,true,'#89b7ff']
};
const SKYJ_ELECTRIC=new Set(['bolt','dragon','raigo','amaruPalm','amaruStorm']);
const SKYJ_TRIAL_ART={spring:0,springRing:0,orbs:1,impact:2,flame:3,rope:4,cloud:5,iron:6,ironRing:6,staff:7};
const SKYJ_MOVE_NAMES={
 spring:'Salto elástico',springRing:'Rebote de resorte',orbs:'Orbes sorpresa',impact:'Dial de Impacto',
 flame:'Lanza de fuego',rope:'Nubes de cuerda',cloud:'Nubes pantanosas',iron:'Hoja de hierro',
 ironRing:'Cerca de hierro',bolt:'El Thor',dragon:'Kiten',staff:'Golpe de bastón',raigo:'Raigo',amaruPalm:L2('Palmas de Amaru','Amaru Palms'),amaruStorm:L2('Tormenta de Amaru','Amaru Storm')
};
for(const [key,[,,,,ranged]] of Object.entries(SKYJ_MOVES))(ranged?FAR:NEAR).push('skyj_'+key);
for(const [i,[id,n,lv,,moves]] of SKYJ_STAGES.entries())
 BOSSES[skyjBoss(id)]={n,lv,art:['skyj_actor',id==='enelFinal'?'amaru':id],
  hp:77+i*3.5,atk:4.23+i*.085,def:4.02+i*.085,spd:87+i*1.35,r:35,
  moves:moves.map(m=>'skyj_'+m),drops:[],where:i?'Skypiea':'Jaya'};

function skyjInsideStrike(e,f,r){
 return dist2(e.x,(e.y-f.y)/.72,f.x,0)<=r*r;
}
function skyjHitCrew(key,f,r){
 const crew=G.map.glpCrew?.crew||[];
 for(const ally of crew){
  if(!ally||ally.remove||!skyjInsideStrike(ally,f,r))continue;
  if(ally.id===SHELLS_CAST_IDS.luffy&&SKYJ_ELECTRIC.has(key)){
   floatText(ally.x,ally.y-38,L2('INMUNE','IMMUNE'),'#9ce8ff');
   continue;
  }
  ally.actionUntil=Math.max(ally.actionUntil||0,G.t+.62);
  ally.nextAssist=Math.max(ally.nextAssist||0,G.t+1.2);
  ally.flash=.19;setAnim(ally,'hurt');
 }
}
hookAround('bossMove',(next,m,move)=>{
 const run=SKYJ_RUN.active,key=move.startsWith('skyj_')?move.slice(5):null,a=SKYJ_MOVES[key];
 if(!a||run?.boss!==m)return next(m,move);
 const p=G.P,[r,dur,mul,art,ranged,col]=a,x=ranged?p.x:m.x,y=ranged?p.y:m.y;
 m.busyT=dur+.24;m.skyjStrikeAt=G.t+dur;m.skyjMove=key;mobFace(m,p.x-m.x,p.y-m.y);setAnim(m,'atk');
 const strike=(px,py,radius,time,scale=1)=>telegraph({shape:'circle',x:px,y:py,r:radius,dur:time,col:col+'60',cb:f=>{
  if(SKYJ_RUN.active!==run||run.boss!==m||m.dying||m.remove||run.finish||G.map!==run.map)return;
  if(key==='orbs'&&expIntercept(run,f))return;
  if(skyjInsideStrike(p,f,radius))hurtPlayer(skyjStrikeDamage(m,key,mul*scale,p),{type:'mob',mid:m.mid,boss:true,lv:m.lv,name:m.name,slow:['rope','cloud'].includes(key)?1.35:0});
  skyjHitCrew(key,f,radius);
  const trial=SKYJ_TRIAL_ART[key];
  addFx({type:'skyjLightning',x:px,y:py,r:radius,art:trial??art,col,trials:trial!==undefined,dur:.67});
  addFx({type:'ring',x:px,y:py,r:radius,dur:.45,col});
  burst(px,py,18,{sp:120,up:42,life:.45,g:120,c:[col,'#ffffff']});
 }});
 if(key==='ironRing'||key==='orbs'){
  strike(x,y,r,dur);
  strike(x+(p.x>=m.x?-63:63),y+29,r*.72,dur+.41,.70);m.busyT+=.41;
 }else if(key==='amaruPalm'){
  const [dx,dy]=DIRV[m.dir];strike(x+dx*47,y+dy*39,r,dur);
 }else if(key==='amaruStorm'){
  strike(x-54,y-19,r,dur);
  strike(x+54,y+19,r,dur+.31,.89);
  m.busyT+=.31;
 }else strike(x,y,r,dur);
 floatText(m.x,m.y-55,SKYJ_MOVE_NAMES[key],col);sfx('cast');
});
hookBefore('drawEnt',e=>{
 if(!e.skyjStrikeAt||e.anim!=='atk'||G.t>e.skyjStrikeAt+.22)return;
 const t=e.skyjStrikeAt-G.t;e.af=t>.26?0:t>.08?1:t>-.16?2:3;
});

const SKYJ_LOOT=new Map(SKYJ_STAGES.map(([id])=>[skyjBoss(id),[]])),SKYJ_SOURCES=new Map();
function skyjLoot(boss,id,ch,pity){
 const row={id,ch,pity,boss:skyjBoss(boss)};
 SKYJ_LOOT.get(row.boss).push(row);SKYJ_SOURCES.set(id,row);return row;
}
const SKYJ_PALETTES=[
 [SY.marino,SY.oro],[SY.crema,SY.morado],[SY.marron||SY.oro,SY.rojo],
 [SY.morado,SY.crema],[SY.blanco,SY.negro],[SY.crema,SY.verde],
 [SY.celeste,SY.oro],[SY.blanco,SY.oro]
];
const SKYJ_FITS=[['head','of_headwrap','Pañuelo','Headwrap'],['body','drum_coat','Abrigo','Coat'],['legs','rm_pantalon','Pantalones','Trousers']];
for(const [i,[boss,name]] of SKYJ_STAGES.entries())for(const [slot,k,es,en] of SKYJ_FITS){
 const cos='c_skyj_'+boss+'_'+slot,id='cosi_'+cos,n=L2(es,en)+' · '+name;
 const [m,s]=SKYJ_PALETTES[i];
 cosm(cos,n,slot,()=>({k,m,s,cover:slot==='head'?'hat':undefined}),{src:name});
 it(id,{n,t:'cos',cos,price:31000,rar:4,icon:['hanger']});
 SKYJ_SOURCES.set(cos,skyjLoot(boss,id,.16,9));
}
const SKYJ_STAVES=new Set();
for(const cls of Object.keys(CLASSES)){
 const base=Object.values(ITEMS).filter(i=>i.slot==='weapon'&&i.cls===cls&&i.lv<=690&&!i.leg&&!i.curse)
  .sort((a,b)=>b.atk-a.atk)[0];
 if(!base)continue;
 const id='skyj_staff_'+cls;
 it(id,{...base,id,n:L2('Bastón eléctrico de Enel','Enel’s lightning staff'),lv:690,
  atk:base.atk,icon:['skyj_staff'],rar:5,price:212000,stack:false,
  d:L2('Tu siguiente golpe contra un monstruo descarga un rayo. Recarga de 4 segundos.','Your next hit against a monster calls lightning. Four-second cooldown.')});
 SKYJ_STAVES.add(id);skyjLoot('enelFinal',id,.22,8);
}
function skyjDrops(m){
 const p=G.P,counts=p.skyjPity??={};
 for(const {id,ch,pity} of SKYJ_LOOT.get(m.mid)||[]){
  if((ITEMS[id].cls&&ITEMS[id].cls!==p.cls)||drOwned(p,id)||(id==='df683_goro'&&p.fruit==='goro'))continue;
  const count=counts[id]=Math.min(pity,(counts[id]|0)+1);
  if(count<pity&&Math.random()>=Math.min(1,ch*dropEventMul()))continue;
  if(giveItem(id,1,true)){delete counts[id];lootFx(m.x,m.y,id);}
 }
 markDirty(true);
}
for(const [boss,rows] of SKYJ_LOOT)BOSS_EXTRA[boss]=()=>rows.filter(({id})=>!ITEMS[id].cls||ITEMS[id].cls===G.P.cls).map(({id,ch,pity})=>
 [id,ch,L2('garantía en ','guaranteed in ')+Math.max(1,pity-(G.P.skyjPity?.[id]||0))]);
hookAround('itemSources',(next,id)=>{
 const d=SKYJ_SOURCES.get(id);
 if(!d)return next(id);
 const i=SKYJ_STAGES.findIndex(([key])=>skyjBoss(key)===d.boss),[,name,,loc]=SKYJ_STAGES[i];
 return [[name+' · '+Math.round(d.ch*100)+'% · '+L2('garantía ','guarantee ')+d.pity,{loc,m:i?SKYJ_ID:GL_ID,t:name}]];
});
hookBefore('hitMob',(m,base,src)=>{
 const p=G.P;
 if(!SKYJ_STAVES.has(p?.equip?.weapon?.id)||!m||m.dying||!base||src?.summon||src?.chain||src?.skyjDischarge||G.t<(p._skyjBoltAt||0))return;
 p._skyjBoltAt=G.t+4;
 addFx({type:'skyjLightning',x:m.x,y:m.y,r:43,art:0,col:'#a0deff',dur:.56});
 // Route the extra hit through the standard monster damage rules without triggering another discharge.
 const owner=p,map=G.map;
 delayAct(.12,()=>{
  if(G.P===owner&&G.map===map&&!owner.dead&&!m.dying&&!m.remove)
   hitMob(m,owner.S.atk*.28,{skyjDischarge:true,summon:true});
 });
});
function skyjGuide(){
 return [L2('Jaya (nivel 680): desembarca en Mock Town. Recupera el oro con Cricket y navega en el Merry a la corriente al este.','Jaya (level 680): land in Mock Town. Help Cricket recover the gold, then sail the Merry east to the stream.'),
  L2('Cruza la Puerta del Cielo y desembarca en Angel Island. Conis inicia las pruebas. Tras ganar los dos duelos de Enel, el primer cierre mejora a la tripulación.','Cross Heaven’s Gate and land at Angel Island. Conis starts the trials. Winning both Enel fights gives the crew a bonus on the first clear.'),
  ...SKYJ_STAGES.map(([id,n,lv,,moves])=>n+' · '+lv+' · '+moves.map(k=>SKYJ_MOVE_NAMES[k]).join(', ')+' — '+
   (id==='enelFinal'?L2('Bastón de tu clase: 22%, garantía 8. Goro Goro: 12%, garantía 10. ','Your class staff: 22%, guaranteed by 8. Goro Goro: 12%, guaranteed by 10. '):'')+
   L2('Ropa: 16% por pieza, garantía 9.','Clothes: 16% per piece, guaranteed by 9.'))];
}
GSIS.unshift(['skypiea','☁ Jaya y Skypiea',skyjGuide,()=>({loc:JAYA_MOOR,m:GL_ID,t:'Jaya'} )]);
LUPA_DAWN.push(['skypiea',()=>L2('Jaya y Skypiea','Jaya and Skypiea'),skyjGuide,()=>({loc:JAYA_MOOR,m:GL_ID,t:'Jaya'})]);

const SKYJ_IMAGES={},SKYJ_ATLASES=new Map(),SKYJ_READY=['amaru','enel','wyper','bellamy','satori','shura','gedatsu','ohm'];
for(const [key,src] of Object.entries(SKYJ_BITMAPS))a47Load(src,im=>{
 SKYJ_IMAGES[key]=im;
 const actor=key==='amaruAction'?'amaru':key;
 SKYJ_ATLASES.delete(actor);
 for(const e of G.ents)if(e.def?.art?.[0]==='skyj_actor'&&e.def.art[1]===actor)e.atlas=skyjActorAtlas(actor);
});
function skyjActorAtlas(key){
 if(SKYJ_ATLASES.has(key))return SKYJ_ATLASES.get(key);
 const im=SKYJ_IMAGES[key],idx={...DAWN_ALT_ANIMS,cast:6};
 if(!im)return getAtlas('skyj:boss:'+key,()=>buildAtlas(LK({g:'m',hair:HAIRS.negro,main:SY.oro,outfit:'guard'}),['idle','walk','atk','hurt','cast']));
 const amaru=key==='amaru',action=amaru&&SKYJ_IMAGES.amaruAction;
 const dirs=[0,2,3,1],w=amaru?116:82,h=amaru?118:84;
 if(action)idx.cast=12;
 const atlas=dawnPixelAtlas(w,h,idx,action?14:12,(g,col,row)=>{
  const dir=dirs[row],sign=dir===2?-1:dir===3?1:0;
  const source=col===2?1:col===4?2:col===7||col===8?3:0;
  const dash=source===3?sign*3:0;
  const useAction=action&&(col===8||col===13),sourceRow=useAction?(col===13?1:0):source;
  const size=w*2-16;
  g.drawImage(useAction?action:im,dir*192,sourceRow*192,192,192,8+dash,9,size,size);
 });
 if(action)atlas.frames={atk:4,cast:2};
 SKYJ_ATLASES.set(key,atlas);return atlas;
}
hookAround('mobAtlasFor',(next,art)=>art?.[0]==='skyj_actor'?skyjActorAtlas(art[1]):next(art));
hookAround('drawFx',(next,f,cx,cy)=>{
 if(f.type!=='skyjLightning')return next(f,cx,cy);
 const x=f.x-cx,y=f.y-cy,art=SKYJ_IMAGES[f.trials?'trials':'lightning'];
 if(!art){
  ctx.save();ctx.strokeStyle=f.col;ctx.globalAlpha=1-f.t/f.dur;ctx.lineWidth=3;
  ctx.beginPath();ctx.ellipse(x,y,f.r*.87,f.r*.46,0,0,7);ctx.stroke();ctx.restore();return;
 }
 const size=f.r*(!f.trials&&f.art===3?2.35:2.04);
 ctx.save();ctx.globalAlpha=Math.min(1,(1-f.t/f.dur)*1.55);
 ctx.drawImage(art,(f.art%4)*192,Math.floor(f.art/4)*192,192,192,x-size/2,y-size*(!f.trials&&f.art===0?.94:.60),size,size);
 ctx.restore();
});
hookAround('genIcon',(next,spec)=>{
 if(spec[0]!=='skyj_staff')return next(spec);
 const im=SKYJ_IMAGES.staff;
 if(!im)return next(['staff',56]);
 const p=new Pix(16,16),g=mkCanvas(16,16).getContext('2d');
 g.drawImage(im,0,0,16,16);
 p.d.set(new Uint32Array(g.getImageData(0,0,16,16).data.buffer));return p;
});
hookAround('iconHTML',(next,spec,size=32,extra='')=>{
 if(spec[0]!=='skyj_staff'||!SKYJ_IMAGES.staff)return next(spec,size,extra);
 return '<img class="ico '+esc(extra)+'" src="'+SKYJ_BITMAPS.staff+'" width="'+size+'" height="'+size+'" alt="">';
});
function skyjDrawGate(g,x,y,w){
 const im=SKYJ_IMAGES.gate;
 if(im){const h=w*im.height/im.width;g.drawImage(im,x-w/2,y-h,w,h);return;}
 g.strokeStyle='#fff1aa';g.lineWidth=w*.06;g.beginPath();g.ellipse(x,y,w*.44,w*.38,0,Math.PI,0);g.stroke();
}
WORLD_DRAW.push((cx,cy)=>{
 const M=G.map,P=G.P;
 if(M?.skypiea){
  const [x,y]=dawnPx(SKYJ_GATE);
  if(x>=cx-160&&x<=cx+VW+160&&y>=cy-130&&y<=cy+VH+130)skyjDrawGate(ctx,x-cx,y-cy+12,235);
  if(!P.dawnHelm&&P.dawnBoat?.skypiea){
   const [bx,by]=dawnPx(SKYJ_MOOR);dawnShipSprite(cx,cy,dawnMerrySprite()||dawnSprite('boat'),bx,by+16,'right');
  }
 }
 if(M?.jaya&&P.dawnHelm&&P.skyjQuest>=2){
  const [x,y]=dawnPx(JAYA_STREAM),px=x-cx,py=y-cy;
  if(px < -125||px > VW+125||py < -125||py > VH+125)return;
  ctx.save();ctx.strokeStyle='#bceeff';ctx.globalAlpha=.72;ctx.lineWidth=2;
  for(let i=0;i<4;i++){const r=12+(G.t*34+i*13)%54;ctx.beginPath();ctx.ellipse(px,py,r,r*.48,0,0,7);ctx.stroke();}
  ctx.restore();
 }
});

// Recolor only the liquid tiles. The Merry still uses the normal deep-water collision.
function skyjCloudTerrain(g,cx,cy){
 const M=G.maps[SKYJ_ID];
 if(!M)return;
 const startX=cx*CH,startY=cy*CH;
 const colors=['#a0d9ed','#b6e5f4','#d4f1f9','#ebfaff'];
 for(let ty=0;ty<CH;ty++)for(let tx=0;tx<CH;tx++){
  if(M.ter[tileAt(M,startX+tx,startY+ty)]!==T.DEEP)continue;
  for(let y=0;y<16;y+=4)for(let x=0;x<16;x+=4){
   const wx=(startX+tx)*16+x,wy=(startY+ty)*16+y;
   const m=Math.sin(wx*.017+Math.sin(wy*.028))*Math.sin(wy*.036+wx*.009);
   g.fillStyle=colors[Math.min(3,Math.max(0,Math.round(1.5+m*1.47)))];
   g.fillRect(tx*16+x,ty*16+y,4,4);
  }
 }
}
hookAfter('makeSkypiea',M=>{M.decorate=skyjCloudTerrain;return M;});
hookAround('renderChunk',(next,M,cx,cy)=>M?.skypiea
 ?finishChunk(M,cx,cy,chunkPixels(mapData(M),cx,cy)):next(M,cx,cy));
hookAfter('gearTiers',(gear,p)=>{
 if(SKYJ_STAVES.has(p.equip?.weapon?.id))gear.skyjStaff=true;
 return gear;
});
hookAfter('heroLook',(look,cls,app,gear)=>{
 if(gear?.skyjStaff)look.weapon={k:'staff',tier:gear.weapon,orb:['#56351a','#a26725','#d59b39','#ffdb7d','#fff8ca']};
 return look;
});
