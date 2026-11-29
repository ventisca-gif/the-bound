// Alabasta uses the native Grand Line map, combat, crew, inventory and cinematic player.
const AL_NAME='Alabasta',AL_BOX=[710,217,941,457],AL_PIER=[810,444],AL_MOOR=[810,456],AL_LV=670;
const AL_LUF=SHELLS_CAST_IDS.luffy,AL_ROBIN='alabasta_robin';
const AL_FIGHTS=[
 ['croc','Crocodile',671,'sand',[784,363],L2('Primer duelo en el desierto','First desert duel')],
 ['four','Mr. 4',670,'bomb',[781,314],L2('Pelotas explosivas','Explosive baseballs')],
 ['merry','Miss Merry Christmas',672,'tunnel',[798,301],L2('Ataques bajo la arena','Underground strikes')],
 ['bon','Bon Clay',673,'kick',[846,307],L2('Patada de ballet','Ballet kick')],
 ['double','Miss Doublefinger',675,'spike',[865,291],L2('Corona de púas','Crown of spikes')],
 ['one','Mr. 1 · Daz Bones',676,'blade',[850,269],L2('Cruce de hojas de acero','Crossed steel blades')],
 ['croc2','Crocodile',678,'sand',[852,246],L2('Revancha con agua','Water rematch')],
 ['croc3','Crocodile',680,'hook',[856,228],L2('Gancho, arena y veneno','Hook, sand and poison')]
];
const AL_CAST={
 vivi:['Nefertari Vivi','La guerra empezó con una mentira. Si llegamos a Alubarna a tiempo, aún puedo detenerla.','The war began with a lie. If we reach Alubarna in time, I can still stop it.'],
 cobra:['Nefertari Cobra','El reino son sus personas. Si el palacio tiene que caer para salvarlas, que caiga.','The kingdom is its people. If the palace must fall to save them, let it fall.'],
 igaram:['Igaram','El cruce del Sandora sigue abierto. Los guardias vigilan la carretera del norte.','The Sandora crossing is still open. The guards are watching the north road.'],
 pell:['Pell','Vigilaré la torre desde arriba. Si ves una señal en el cielo, sal de la plaza.','I’ll watch the tower from above. If you see a signal in the sky, leave the square.'],
 chaka:['Chaka','Alguien se hace pasar por soldados del reino. Mis hombres vigilan la puerta, no buscan pelea.','Someone is posing as royal soldiers. My men are watching the gate, not looking for a fight.'],
 koza:['Koza','Vivi, escúchame. Muchos cruzamos el desierto porque creímos que nadie iba a ayudarnos.','Vivi, listen. Many of us crossed the desert because we thought nobody would help us.'],
 robin:['Nico Robin','Crocodile se equivoca sobre lo que hay en esa tumba. Yo busco otra cosa.','Crocodile is wrong about what’s in that tomb. I’m looking for something else.'],
 ace:['Portgas D. Ace','Si ves a mi hermano, dile que guarde algo de agua para el camino.','If you see my brother, tell him to save some water for the road.'],
 karoo:['Karoo','¡Cuac!','Quack!'],
 toto:['Toto','El agua de Yuba no se ha ido. A veces hay que cavar un poco más.','Yuba’s water is still here. Sometimes you just need to dig a little deeper.']
};
const AL_RUN={active:null},AL_ART={cache:new Map(),poses:{}},AL_PREFIX='alabasta_';
const AL_NPCS=[['vivi',810,437],['ace',816,433],['karoo',806,434],['toto',753,359],['igaram',818,331],
 ['koza',878,321],['chaka',850,263],['pell',861,251],['cobra',845,243],['robin',860,233]];
SAVEKEYS.push('alabastaRuns','alabastaPity','alabastaRobin','alabastaCrewWear');
CREW_POW_ARCS.push(['alabasta',AL_NAME,P=>P.alabastaRuns||0]);

function alFoot(P=G.P,M=G.map){return !!(M?.grandLine&&P?.dawnBoat?.alabasta&&!P.dawnHelm&&!P.dead);}
function alInside(x,y){return x>=AL_BOX[0]&&x<=AL_BOX[2]&&y>=AL_BOX[1]&&y<=AL_BOX[3];}
function alRiver(y){return Math.round(825+5*Math.sin(y*.052));}
function alPopulate(M){
 if(!M?.grandLine||M.alabasta)return;
 M.alabasta=true;
 for(let y=AL_BOX[1];y<=449;y++)for(let x=AL_BOX[0];x<=AL_BOX[2];x++){
  const edge=Math.pow(Math.abs((x-826)/111),2.75)+Math.pow(Math.abs((y-334)/115),3.5);
  if(edge>1+.025*Math.sin(x*.22+y*.47))continue;
  const river=Math.abs(x-alRiver(y)),bridge=Math.abs(y-333)<=2||Math.abs(y-387)<=2;
  M.ter[M.I(x,y)]=river<4?(bridge?T.BRIDGE:T.WATER):T.SAND;
 }
 rectTer(M,807,441,813,450,T.PLANK,1);
 for(const [x,y,rx,ry] of [[809,432,12,8],[750,359,12,7],[783,311,14,10],[858,307,17,13],[854,250,22,18],[879,321,10,6]]){
  for(let j=y-ry;j<=y+ry;j++)for(let i=x-rx;i<=x+rx;i++)
   if(Math.abs(i-alRiver(j))>=4&&M.ter[M.I(i,j)]===T.SAND)M.ter[M.I(i,j)]=T.COBBLE;
  for(const [dx,dy] of [[-rx+4,-ry+2],[rx-4,-ry+2],[-rx+3,ry-1],[rx-3,ry-1]])
   if(M.ter[M.I(x+dx,y+dy)]===T.COBBLE)addBuilding(M,x+dx,y+dy,7,5,{style:'puerto',roof:'slate',box:true});
 }
 addBuilding(M,854,238,16,9,{style:'inn',roof:'blue',big:true});
 for(let y=230;y<440;y+=3)for(let x=723;x<926;x+=3){
  const i=M.I(x,y),r=hash2(x,y,136);
  if(M.ter[i]===T.SAND&&M.objAt[i]<0&&r>.963&&Math.abs(x-alRiver(y))<20)addObj(M,'tree',x,y,{sp:'palma',deco:true,solid:false});
 }
 M.npcDefs??=[];
 for(const [id,x,y] of AL_NPCS)M.npcDefs.push({id:AL_PREFIX+id,x,y,face:'down'});
}
hookAfter('makeGrandLine',M=>{alPopulate(M);return M;});
hookAround('glpDrawMissingChunk',(next,M,g,cx,cy,ox,oy)=>{
 if(!M?.alabasta||!alInside(cx*CH+CH/2,cy*CH+CH/2))return next(M,g,cx,cy,ox,oy);
 for(let y=cy*CH;y<(cy+1)*CH;y++)for(let x=cx*CH;x<(cx+1)*CH;x++){
  const k=M.ter[M.I(x,y)];
  g.fillStyle=k===T.SAND?'#d6ad70':GLP_FAST_TERRAIN[k]||'#347ca4';
  g.fillRect(x*16-ox,y*16-oy,16,16);
 }
});
hookAfter('otherPOI',(rows,M)=>{
 if(M.alabasta)rows.push({c:'ship',x:810,y:456,t:L2('Alabasta · Nanohana','Alabasta · Nanohana')},
  {c:'inn',x:750,y:359,t:'Yuba'},{c:'inn',x:783,y:311,t:'Rainbase'},{c:'inn',x:854,y:250,t:'Alubarna'});
 return rows;
});
function alDock(){
 const p=G.P;
 if(!G.map?.alabasta||!p||p.dead||G.fading||AL_RUN.active)return null;
 if(p.dawnHelm?.kind==='skiff'&&!merryDeck()&&conomiNear(p,AL_MOOR,60))return p.lv>=AL_LV?'al_land':'al_lock';
 return alFoot()&&conomiNear(p,AL_PIER,38)?'al_leave':null;
}
XACT.al_land=[L2('Desembarcar en Nanohana','Land at Nanohana'),'ways',()=>{if(alDock()==='al_land')
 dawnIslandDock(true,'alabasta',AL_PIER,AL_MOOR,AL_NAME,L2('Habla con Vivi en Nanohana.','Talk to Vivi in Nanohana.'));}];
XACT.al_leave=[L2('Volver al Going Merry','Return to the Going Merry'),'ways',()=>{if(alDock()==='al_leave')
 dawnIslandDock(false,'alabasta',AL_PIER,AL_MOOR,AL_NAME,'');}];
XACT.al_lock=[L2('Alabasta · nivel 670','Alabasta · level 670'),'ways',()=>toast(L2('Necesitas nivel 670.','You need level 670.'),'info')];
hookAround('interactTarget',next=>{
 const k=alDock();return k?{kind:'xact',label:XACT[k][0],icon:'ways',o:{xact:k}}:next();
});

function alLook(id){
 const robe=['vivi','robin','pell','double','merry'].includes(id);
 return LK({g:robe?'f':'m',hair:id==='vivi'?HAIRS.azul:HAIRS.negro,main:robe?SY.morado:SY.oro,outfit:robe?'robe':'guard'});
}
function alAtlas(id){
 if(AL_ART.cache.has(id))return AL_ART.cache.get(id);
 const row=AL_IMAGE_ROWS.findIndex(r=>r.ids.includes(id));
 if(row<0)return getAtlas('Alabasta:'+id,()=>buildAtlas(alLook(id),['idle','walk','atk','cast','hurt']));
 const {key,ids}=AL_IMAGE_ROWS[row],im=AL_ART[key],authored=AL_ART.poses[id];
 if(!im)return getAtlas('Alabasta:'+id,()=>buildAtlas(alLook(id),['idle','walk','atk','cast','hurt']));
 const c=AL_CELL,at=ids.indexOf(id)*c,dirs=['down','up','left','right'];
 const dim=id==='karoo'?46:id==='croc'?83:73,idx={};
 const reach={croc:11,one:10,bon:12,double:7,four:8,merry:5,robin:4}[id]||5;
 let n=0;
 for(const a of ['idle','walk','atk','cast','hurt']){idx[a]=n;n+=ANIMS[a][1];}
 const res=dawnPixelAtlas(dim,dim,idx,n,(g,col,row)=>{
  const dir=dirs.find(d=>DIRI[d]===row),sx=dirs.indexOf(dir)*c;
  const size=(dim-20)*2,baseX=dim-size/2,baseY=dim*2-size-9;
  const side=dir==='left'||dir==='right',sign=dir==='left'?-1:1;
  const posedX=sx/c*AL_POSE_WIDTH,posedW=Math.round(size*AL_POSE_WIDTH/c),posedLeft=dim-posedW/2;
  const moving=col>=idx.walk&&col<idx.atk,striking=col>=idx.atk&&col<idx.cast;
  if(authored&&(moving||striking)){
   if(moving){
    const f=col-idx.walk,pose=[1,0,2,0][f];
    g.drawImage(authored,posedX,pose*c,AL_POSE_WIDTH,c,posedLeft,baseY,posedW,size);
   }else{
    const f=col-idx.atk;
    if(f===0)g.drawImage(authored,posedX,0,AL_POSE_WIDTH,c,posedLeft,baseY+2,posedW,size);
    else{
     const shift=[0,0,3,1][f]*(side?sign:0);
     g.drawImage(authored,posedX,c*3,AL_POSE_WIDTH,c,posedLeft+shift,baseY-[0,1,2,0][f],posedW,size);
    }
   }
   return;
  }
  if(col>=idx.walk&&col<idx.atk){
   const f=col-idx.walk,bob=[-2,0,-2,0][f],cut=Math.round(c*.72);
   const top=Math.round(size*cut/c),legs=size-top,half=c/2;
   g.drawImage(im,sx,at,c,cut,baseX,baseY+bob,size,top);
   for(let leg=0;leg<2;leg++){
    const lift=(f===0&&leg===0||f===2&&leg===1)?5:0;
    const dx=side?(leg?1:-1)*[3,1,-3,-1][f]*sign:0;
    g.drawImage(im,sx+leg*half,at+cut,half,c-cut,baseX+leg*size/2+dx,baseY+top+bob,size/2,legs-lift);
   }
   return;
  }
  if(col>=idx.atk&&col<idx.cast){
   const f=col-idx.atk,push=[-.2,.26,1,.36][f]*reach;
   const lean=(id==='bon'?.18:id==='croc'?.09:.13)*[0,.15,1,.4][f];
   g.translate(dim,dim*2-8);
   if(side)g.transform(1,0,-lean*sign,1,push*sign,0);
   else g.translate(0,(dir==='up'?-1:1)*push*.48);
   g.drawImage(im,sx,at,c,c,-size/2,-size-1,size,size);
   return;
  }
  const bob=col===1||col>=idx.cast&&col<idx.hurt?-2:0;
  if(authored)g.drawImage(authored,posedX,0,AL_POSE_WIDTH,c,posedLeft,baseY+bob,posedW,size);
  else g.drawImage(im,sx,at,c,c,baseX,baseY+bob,size,size);
 });
 res.frames={idle:2,walk:4,atk:4,cast:2,hurt:1};
 res.alAuthored=!!authored;
 res.drawPortrait=cvs=>{
  const g=cvs.getContext('2d'),d=Math.min(cvs.width,cvs.height);
  g.clearRect(0,0,cvs.width,cvs.height);g.imageSmoothingEnabled=false;
  g.drawImage(res.hd,0,0,dim*2,dim*2,(cvs.width-d)/2,(cvs.height-d)/2,d,d);
 };
 AL_ART.cache.set(id,res);return res;
}
for(const [id,[name,es,en]] of Object.entries(AL_CAST))
 NPCS[AL_PREFIX+id]={n:name,title:AL_NAME,lines:[L2(es,en)],look:alLook(id),atlas:()=>alAtlas(id),quests:[]};
hookAround('mobAtlasFor',(next,art)=>art?.[0]==='al_actor'?alAtlas(art[1]):next(art));
const AL_ENEMY=id=>AL_PREFIX+'boss_'+id;
for(const [i,[id,name,lv,move]] of AL_FIGHTS.entries()){
 BOSSES[AL_ENEMY(id)]={n:name,lv,art:['al_actor',id.startsWith('croc')?'croc':id],hp:49+i*3.7,atk:3.78+i*.067,
  def:3.6+i*.061,spd:80+i*1.3,r:34,moves:['al_'+move,i%2?'charge':'slam'],drops:[],where:AL_NAME};
}
for(const {key} of AL_IMAGE_ROWS.concat({key:'scene'}))if(AL_IMAGES[key])a47Load(AL_IMAGES[key],img=>{
 AL_ART[key]=img;AL_ART.cache.clear();
 for(const e of G.ents){
  if(e.id?.startsWith(AL_PREFIX)&&NPCS[e.id])e.atlas=npcAtlas(e.id);
  if(e.def?.art?.[0]==='al_actor')e.atlas=alAtlas(e.def.art[1]);
 }
});

// Draw the outfit over the original animation atlas, preserving its alpha and anchors.
const AL_CREW_PALETTES=new Map([
 [AL_LUF,[[97,35,58],[225,198,161],[75,142,182]]],
 [SHELLS_CAST_IDS.zoro,[[55,52,51],[219,207,165],[71,106,61]]],
 [BAR_SANJI,[[43,62,103],[147,174,212],[73,103,167]]],
 [ORANGE_NAMI,[[111,66,155],[235,221,198],[110,169,210]]],
 [SYRUP_USOPP,[[120,77,42],[198,167,109],[86,132,155]]],
 [DR_CH,[[109,79,149],[224,195,206],[117,126,188]]],
 [AL_ROBIN,[[67,44,85],[222,198,179],[129,143,185]]]
]);
const AL_CREW_ATLASES=new WeakMap();
for(const [id,src] of Object.entries(AL_POSE_IMAGES))a47Load(src,img=>{
 AL_ART.poses[id]=img;AL_ART.cache.delete(id);
 for(const e of G.ents)if(e.def?.art?.[0]==='al_actor'&&e.def.art[1]===id)e.atlas=alAtlas(id);
});
function alTextile(id,a){
 const [main,trim,scarf]=AL_CREW_PALETTES.get(id);
 function textile(source,scale){
  const img=mkCanvas(source.width,source.height),g=img.getContext('2d',{willReadFrequently:true});
  g.drawImage(source,0,0);
  const frame=g.getImageData(0,0,img.width,img.height),px=frame.data;
  const cellW=a.fw*scale,cellH=a.fh*scale;
  const cut=id===DR_CH?.59:id===AL_LUF?.31:id===SHELLS_CAST_IDS.zoro?.29:.36;
  for(let oy=0;oy<img.height;oy+=cellH)for(let ox=0;ox<img.width;ox+=cellW){
   let top=cellH,bottom=0;
   for(let y=0;y<cellH;y++)for(let x=0;x<cellW;x++){
    if(px[((oy+y)*img.width+ox+x)*4+3]<90)continue;
    top=Math.min(top,y);bottom=Math.max(bottom,y);
   }
   const torso=top+(bottom-top)*cut,hem=top+(bottom-top)*.82;
   for(let y=Math.ceil(torso);y<=hem;y++)for(let x=0;x<cellW;x++){
    const i=((oy+y)*img.width+ox+x)*4,fy=y/scale,fx=x/scale-a.ax;
    if(!px[i+3]||Math.abs(fx)>a.fw*.23)continue;
    const r=px[i],gr=px[i+1],b=px[i+2];
    const skin=r>gr*1.04&&gr>b*1.22&&r-gr<85;
    if(skin||Math.max(r,gr,b)<25)continue;
    const neckline=y<torso+(bottom-top)*.12&&Math.abs(fx)<a.fw*.12;
    const vertical=(Math.floor(fx)+100)%4===0;
    const line=id===SHELLS_CAST_IDS.zoro?vertical:Math.abs(fx)<1||Math.floor(fy)%7===0&&Math.abs(fx)>5;
    const tint=neckline?scarf:line?trim:main,light=.42+(r*.26+gr*.57+b*.17)/230;
    for(let channel=0;channel<3;channel++)px[i+channel]=Math.min(255,tint[channel]*light);
   }
  }
  g.putImageData(frame,0,0);return img;
 }
 const img=textile(a.img,1),hd=a.dawnPixels&&a.hd?textile(a.hd,2):null;
 return {...a,img,hi:null,hd,hdL:hd?{}:null,blitHD:null,drawPortrait:null,hna:1};
}
function alCrewAtlas(id,a,generated=true){
 const hasArt=generated&&!!AL_CREW_IMAGES[AL_CREW_KEYS.get(id)];
 const cached=AL_CREW_ATLASES.get(a);
 if(cached?.id===id&&cached.hasArt===hasArt)return cached.atlas;
 const painted=alTextile(id,a),atlas=hasArt?alCrewGeneratedAtlas(id,a,painted):painted;
 AL_CREW_ATLASES.set(a,{id,hasArt,atlas});return atlas;
}
function alCrewWear(P,id){
 const wear=P?.alabastaCrewWear?.[id];
 return wear==='normal'||wear==='desert'?wear:alFoot(P)?'desert':'auto';
}
hookAround('npcAtlas',(next,id)=>{
 const wear=AL_CREW_PALETTES.has(id)?alCrewWear(G.P,id):'auto';
 const original=id===AL_LUF&&wear!=='auto'?shellsCastAtlas('luffy'):next(id);
 return wear==='desert'&&AL_CREW_PALETTES.has(id)?alCrewAtlas(id,original):original;
});
hookBefore('drawEnt',e=>{
 if(!e.dawnCrew||!AL_CREW_PALETTES.has(e.id))return;
 const wear=alCrewWear(G.P,e.id),form=e.id===DR_CH?e.drumForm:null;
 if(e.alWear!==wear||e.alForm!==form){
  e.alWear=wear;e.alOutfit=wear==='desert';e.alForm=form;
  if(form!=null){const a=drAtlas('form'+form);e.atlas=e.alOutfit?alCrewAtlas(e.id,a,false):a;}
  else e.atlas=npcAtlas(e.id);
 }
});
DLG_HOOKS.push((npc,opts)=>{
 const p=G.P,id=npc.id;
 if(!p?.alabastaRuns||!AL_CREW_PALETTES.has(id)||!(npc.dawnCrew||npc.aboard||G.map?.merryBajo))return;
 opts.push({label:L2('Armario · Alabasta','Wardrobe · Alabasta'),icon:['hanger'],fn:()=>{
  typeText(L2('Elige qué ropa llevo. El cambio se guarda para los próximos viajes.','Choose what I wear. Your choice is saved for future voyages.'));
  const labels={auto:L2('Según la isla','Match the island'),normal:L2('Traje habitual','Usual outfit'),desert:L2('Traje de Alabasta','Alabasta outfit')};
  setOpts(Object.entries(labels).map(([wear,label])=>({label,fn:()=>{
   (p.alabastaCrewWear??={})[id]=wear;
   npc.atlas=npcAtlas(id);
   markDirty(true);closeDialog();
  }})));
 }});
});

const AL_CINEMAS=[
 ['arrival','Nanohana',L2('Vivi: Hablaré con Koza antes de que los rebeldes lleguen al palacio. Ace nos señala un camino seguro hasta Yuba.','Vivi: I’ll talk to Koza before the rebels reach the palace. Ace shows us a safe path to Yuba.')],
 ['loss',L2('Arena sobre el sombrero','Sand on the straw hat'),L2('El gancho de Crocodile atraviesa el costado de Luffy. Crocodile lo deja hundirse y se marcha rumbo al palacio.','Crocodile’s hook strikes through Luffy’s side. Crocodile leaves him to sink and heads for the palace.')],
 ['rescue',L2('La mano de Robin','Robin’s hand'),L2('Robin saca a Luffy de la arena. Pell lo lleva a resguardo. Con agua y reposo recupera fuerzas mientras sus compañeros frenan a Baroque Works.','Robin pulls Luffy from the sand. Pell carries him to safety. Water and rest restore his strength while his friends hold back Baroque Works.')],
 ['capital','Alubarna',L2('Usopp y Chopper avisan del peligro. Sanji, Zoro y Nami cubren las calles. Pell alza el vuelo hacia la torre mientras Vivi busca a Koza.','Usopp and Chopper sound the alarm. Sanji, Zoro and Nami cover the streets. Pell flies toward the tower while Vivi looks for Koza.')],
 ['water',L2('El agua agarra la arena','Water binds the sand'),L2('Luffy riega la arena para obligar a Crocodile a tomar cuerpo. Crocodile consigue escabullirse hacia la tumba real, donde Cobra y Robin están atrapados.','Luffy wets the sand to force Crocodile to take shape. Crocodile flees into the royal tomb, where Cobra and Robin are trapped.')],
 ['rain',L2('Vuelve la lluvia','Rain returns'),L2('Crocodile cae y la voz de Vivi por fin atraviesa la plaza. La lluvia detiene el combate. Vivi se queda en Alabasta. Robin se despide del palacio y busca al Merry.','Crocodile falls and Vivi’s voice finally reaches the square. The rain stops the fighting. Vivi stays in Alabasta. Robin leaves the palace and seeks the Merry.')]
];
function alSceneActor(g,key,d,x,y,h,pose='idle',frame=0){
 const a=NPCS[key]?npcAtlas(key):alAtlas(key),w=Math.round(h*a.fw/a.fh);
 atlasBlit(g,a,(a.idx[pose]??a.idx.idle)+frame,DIRI[d],x-w/2,y-h,w,h);
}
function alDrawScene(g,t,key){
 if(key==='loss'&&AL_ART.scene){
  g.drawImage(AL_ART.scene,0,0,256,144);return;
 }
 const tomb=key==='water',rain=key==='rain';
 cnSky(g,rain?'#526681':tomb?'#54454c':'#d7a35b',rain?'#becbd3':tomb?'#746470':'#f5d99f');
 cnR(g,tomb?'#a5928c':'#c89b62',0,94,256,50);
 for(let j=0;j<5;j++)cnR(g,tomb?'#655259':'#dfb67c',10+j*55,47+(j%2)*9,22,62);
 if(key==='arrival'){
  alSceneActor(g,'vivi','right',66,128,64);alSceneActor(g,'ace','left',190,127,66);
  alSceneActor(g,AL_LUF,'right',124,132,70,'walk',Math.floor(t*6)%4);
 }else if(key==='loss'){
  alSceneActor(g,'croc','left',159,132,77,'atk',2);alSceneActor(g,AL_LUF,'right',106,139,67,'hurt');
 }else if(key==='rescue'){
  alSceneActor(g,'robin','right',72,128,67);alSceneActor(g,AL_LUF,'left',133,139,65,'hurt');
  alSceneActor(g,'pell','left',192,129,69);
 }else if(key==='capital'){
  alSceneActor(g,'vivi','right',66,132,58);alSceneActor(g,'koza','left',138,132,65);alSceneActor(g,'pell','left',207,102,60);
 }else if(key==='water'){
  alSceneActor(g,AL_LUF,'right',91,139,68,'atk',2);alSceneActor(g,'croc','left',162,137,75);
  for(let i=0;i<18;i++)cnR(g,'#81b6de',95+(i*19%62),96+(i*23%28),2,2);
 }else{
  alSceneActor(g,'vivi','down',76,129,61);alSceneActor(g,'cobra','left',123,130,66);alSceneActor(g,'robin','left',199,127,66);
 }
 if(rain)for(let i=0;i<48;i++)cnR(g,'#a3cadb',(i*67)%256,(i*39+Math.floor(t*96))%144,1,6);
}
for(const [id] of AL_CINEMAS)CN_SC['al_'+id]=(g,t)=>alDrawScene(g,t,id);
function alCine(ids,done){
 cinePlay(ids.map(id=>{
  const [,title,txt]=AL_CINEMAS.find(([key])=>key===id);
  return {s:'al_'+id,title,txt};
 }),done);
}
function alRecruitRobin(npc){
 const p=G.P;
 if(!alFoot()||!p.alabastaRuns||p.alabastaRobin||AL_RUN.active||npc.remove)return;
 p.alabastaRobin=true;
 for(const e of G.ents)if(e.id===AL_ROBIN&&!e.dawnCrew)e.remove=true;
 closeDialog();markDirty(true);
 banner('Nico Robin',L2('Arqueóloga a bordo. Elígela en Organizar tripulación.','Archaeologist aboard. Select her in Manage crew.'));
}
hookAfter('setMap',(_,M)=>{
 if(M!==G.map||!M?.alabasta||!G.P?.alabastaRobin)return;
 for(const e of G.ents)if(e.id===AL_ROBIN&&!e.dawnCrew)e.remove=true;
});
DAWN_CREW.push([AL_ROBIN,'Robin',L2('Arqueóloga','Archaeologist')]);
MB_CREW.push([AL_ROBIN,21,9,'down',P=>!!P.alabastaRobin]);
SYRUP_ALLIES[AL_ROBIN]=[48300,4340,76];
CREW_TECH_COLORS.flower='#ef97bc';
CREW_TECHNIQUES[AL_ROBIN]=[
 ['Clutch · Agarre','Clutch · Grab',102,1,1.48,3.1,'flower'],
 ['Seis Fleur · Giro','Seis Fleur · Twist',115,3,1.62,4.1,'flower'],
 ['Ochenta Fleur · Delphinium','Ochenta Fleur · Delphinium',150,4,1.76,5.1,'flower'],
 ['Cien Fleur · Muro','Cien Fleur · Wall',76,1,1.35,5.8,'flower']
];
hookAfter('crewTechniqueAttack',(ok,M,e,m)=>{
 if(!ok||e.id!==AL_ROBIN)return ok;
 const index=e.crewPose.index;
 if(index===3&&d2(G.P,e)<84**2)
  G.P.shield=Math.max(G.P.shield||0,Math.round(G.P.S.maxhp*.065));
 return ok;
});
hookAround('drawFx',(next,f,cx,cy)=>{
 if(f.type!=='crewTechnique'||f.mode!=='flower')return next(f,cx,cy);
 const t=clamp(f.t/f.delay,0,1),fold=f.tech===3;
 if(alGeneratedFlower(f,cx,cy))return;
 const x=(fold?f.x:lerp(f.x,f.endX,t))-cx,y=(fold?f.y:lerp(f.y,f.endY,t))-cy;
 ctx.save();ctx.globalAlpha=clamp(1-Math.max(0,f.t-f.delay)/.25,0,1);
 ctx.fillStyle='#f098bf';
 const count=[4,6,8,10][f.tech],radius=(fold?24:14)*t;
 for(let i=0;i<count;i++){
  const angle=i*Math.PI*2/count+f.angle;
  const xx=Math.round(x+Math.cos(angle)*radius),yy=Math.round(y+Math.sin(angle)*radius*.58);
  ctx.fillStyle='#af507d';ctx.fillRect(xx-2,yy-2,6,5);
  ctx.fillStyle='#ffc5d2';ctx.fillRect(xx-1,yy-4,4,5);
  ctx.fillStyle='#f098bf';ctx.fillRect(xx+1,yy-6,2,5);
 }
 ctx.restore();
});
DLG_HOOKS.push((npc,opts)=>{
 const p=G.P;
 if(npc.id===AL_ROBIN&&!npc.dawnCrew&&!p.alabastaRobin&&p.alabastaRuns&&alFoot()&&!AL_RUN.active)
  opts.unshift({label:L2('Invitar a Robin al Merry','Invite Robin aboard'),icon:['talk'],fn:()=>alRecruitRobin(npc)});
 if(npc.id!==AL_ROBIN||!p.alabastaRobin||!(npc.dawnCrew||npc.aboard||G.map?.merryBajo))return;
 if(G.map?.id!=='dawn'&&G.map?.id!==GL_ID||npc.aboard)
  opts.push({label:L2('Técnicas de Hana Hana','Flower-Flower techniques'),icon:['sword'],fn:()=>crewTechniqueMenu(npc)});
 const talks=[
  [L2('El poneglyph de Alabasta','Alabasta’s Poneglyph'),L2('Cobra guardó el secreto de su familia. Lo que busco es la historia de quienes hicieron esas piedras.','Cobra protected his family’s secret. I’m looking for the story of the people who made those stones.')],
  [L2('Nami y las cartas del Sandora','Nami and the Sandora charts'),L2('Nami: Si encuentras un paso entre las dunas, dímelo. Robin: Solo si me acompañas a leer las marcas del puente.','Nami: If you find a route through the dunes, tell me. Robin: Only if you come help me read the marks on the bridge.')],
  [L2('Chopper en la biblioteca','Chopper in the library'),L2('Chopper: ¿Los libros también pueden guardar plantas medicinales? Robin: Sí. Empezaremos por las que crecen junto al río.','Chopper: Can books keep medicinal plants, too? Robin: Yes. We’ll start with the ones that grow by the river.')]
 ];
 for(const [label,line] of talks.slice(0,p.drumChopper?3:2))opts.push({label,icon:['book'],fn:()=>typeText(line)});
});

function alNext(run){
 if(AL_RUN.active!==run)return;
 const [,name,,,tile]=AL_FIGHTS[run.stage],coords=dawnPx(tile);
 run.at=freePxNear(run.map,...coords,5)||coords;
 G.P.wp={m:GL_ID,loc:run.at.map(n=>n>>4),t:name,alabasta:true};
 banner(AL_NAME,L2('Sigue la ruta hacia ','Follow the route to ')+name);
}
function alEnd(run){
 if(AL_RUN.active!==run)return;
 if(run.boss&&!run.boss.dying)run.boss.remove=true;
 if(run.boss===G.bossBar)showBoss(null);
 if(G.P.wp?.alabasta)G.P.wp=null;
 AL_RUN.active=null;
}
function alStart(){
 const p=G.P;
 if(!alFoot()||p.lv<AL_LV||!p.dawnCrewJoined||AL_RUN.active)return;
 closeDialog();
 const run=AL_RUN.active={map:G.map,owner:p,stage:0,boss:null};
 alCine(['arrival'],()=>alNext(run));
}
DLG_HOOKS.push((npc,opts)=>{
 if(!alFoot()||!npc.id?.startsWith(AL_PREFIX))return;
 const p=G.P,id=npc.id.slice(AL_PREFIX.length);
 if(id==='vivi'){
  if(!AL_RUN.active&&p.dawnCrewJoined)opts.unshift({label:p.alabastaRuns?L2('Repetir la expedición','Replay the expedition'):L2('Ayudar a Vivi','Help Vivi'),icon:['talk'],fn:alStart});
  if(AL_RUN.active)opts.push({label:L2('Abandonar la expedición','Leave the expedition'),icon:['ways'],fn:()=>{alEnd(AL_RUN.active);closeDialog();}});
  opts.push({label:L2('Botín de Alabasta','Alabasta loot'),icon:['bag'],fn:alLootGuide});
  opts.push({label:L2('Organizar tripulación','Manage crew'),icon:['talk'],fn:()=>{closeDialog();dawnCrewMenu();}});
 }
 if(id==='robin')opts.push({label:L2('Preguntar por el poneglyph','Ask about the Poneglyph'),icon:['book'],fn:()=>typeText(L2('Hay historias que un rey no puede proteger encerrándolas. Esta noche prefiero buscar mi propio camino.','Some histories cannot be protected by locking them away. Tonight I’d rather find my own way.'))});
 if(id==='ace')opts.push({label:L2('Hablar de Luffy','Talk about Luffy'),icon:['talk'],fn:()=>typeText(L2('Que regrese del desierto con todo su equipo. Lo demás puede esperar.','Tell him to come back with his whole crew. Everything else can wait.'))});
});
V33_TICKS.push(()=>{
 const run=AL_RUN.active,p=G.P,M=G.map;
 if(!run)return;
 if(run.owner!==p||run.map!==M||!alFoot()||!alInside(p.x>>4,p.y>>4)){alEnd(run);return;}
 if(run.boss?.remove&&!run.boss.dying){alEnd(run);return;}
 if(run.boss||!run.at||dist2(p.x,p.y,...run.at)>106**2)return;
 const [key,,lv]=AL_FIGHTS[run.stage],m=spawnMob(AL_ENEMY(key),lv,...run.at,0,null,true);
 Object.assign(m,{state:'fight',cd:1.3,mcd:.85,noLeash:1});
 run.boss=m;run.at=null;p.wp=null;showBoss(m);sfx('boss');
});
function alFirstLoss(run){
 const m=run.boss,p=G.P;
 m.remove=true;run.boss=null;run.stage++;
 if(p.target===m)p.target=null;
 showBoss(null);
 alCine(['loss','rescue'],()=>{
  if(AL_RUN.active!==run||p!==G.P)return;
  p.hp=Math.max(p.hp,Math.round(p.S.maxhp*.75));
  p.ifr=Math.max(p.ifr||0,1.4);
  p.mp=Math.max(p.mp,Math.round(p.S.maxmp*.6));
  alNext(run);
 });
}
// The scripted defeat cannot award a kill, even if a single attack crosses the phase threshold.
hookAround('hitMob',(next,m,base,src)=>{
 const run=AL_RUN.active;
 if(run?.stage!==0||run.boss!==m||m.dying||m.remove)return next(m,base,src);
 return next(m,Math.min(base,Math.max(0,m.hp*.18)),src);
});
V33_TICKS.push(()=>{
 const run=AL_RUN.active;
 if(run?.stage===0&&run.boss&&run.boss.hp<=run.boss.maxhp*.66)alFirstLoss(run);
});
hookBefore('playerDie',()=>{
 const run=AL_RUN.active,p=G.P;
 if(run?.stage!==0||!run.boss||run.owner!==p||run.map!==G.map||!alFoot())return;
 p.hp=1;alFirstLoss(run);return HOOK_SKIP;
});
hookBefore('killMob',m=>{
 const run=AL_RUN.active;
 if(run?.stage===0&&run.boss===m){alFirstLoss(run);return HOOK_SKIP;}
});
hookAfter('killMob',(_,m)=>{
 const run=AL_RUN.active,p=G.P;
 if(run?.boss!==m||run.stage===0)return;
 alGiveLoot(m);run.boss=null;run.stage++;
 if(run.stage===AL_FIGHTS.length){
  p.alabastaRuns=(p.alabastaRuns||0)+1;
  alEnd(run);markDirty(true);alCine(['rain']);return;
 }
 if(run.stage===3||run.stage===7)alCine([run.stage===3?'capital':'water'],()=>alNext(run));
 else alNext(run);
});

const AL_MOVES={
 sand:[57,1.04,1.36,'#e7bc72',true],bomb:[48,.9,1.38,'#ff9869',true],
 tunnel:[36,.82,1.31,'#c69e68',true],kick:[49,.74,1.31,'#ed91c4',false],
 spike:[46,.92,1.43,'#c5a5e9',false],blade:[55,.86,1.53,'#dae8f2',false],
 hook:[64,1.02,1.63,'#e8cd55',true]
};
for(const [key,[,,,,ranged]] of Object.entries(AL_MOVES))(ranged?FAR:NEAR).push('al_'+key);
function alStrike(run,m,key,x,y,r,dur,mul,col){
 telegraph({shape:'circle',x,y,r,dur,col:col+'53',cb:f=>{
  if(AL_RUN.active!==run||run.boss!==m||m.dying||m.remove||G.map!==run.map)return;
  const p=G.P,dx=p.x-f.x,dy=(p.y-f.y)/.6;
  if(dx*dx+dy*dy<=r*r)hurtPlayer(m.atk*mul,{type:'mob',mid:m.mid,boss:true,lv:m.lv,
   name:m.name,poison:key==='hook',slow:key==='sand'?1.4:0});
  addFx({type:'ring',x,y,r,dur:.42,col});
  burst(x,y,24,{sp:130,up:52,g:140,life:.6,c:[col,'#ffe9bf']});
 }});
}
hookAround('bossMove',(next,m,move)=>{
 const run=AL_RUN.active,key=move.startsWith('al_')?move.slice(3):null,a=AL_MOVES[key];
 if(!a||run?.boss!==m)return next(m,move);
 const p=G.P,[r,dur,mul,col,ranged]=a,x=ranged?p.x:m.x,y=ranged?p.y:m.y;
 m.busyT=dur+.2;m.alStrikeAt=G.t+dur;mobFace(m,p.x-m.x,p.y-m.y);setAnim(m,'atk');
 alStrike(run,m,key,x,y,r,dur,mul,col);
 if(key==='blade'||key==='hook'&&m.enraged){
  const sign=p.x>=m.x?1:-1;
  alStrike(run,m,key,x-sign*53,y+14,r*.71,dur+.42,mul*.8,col);
  m.busyT+=.42;
 }
 sfx('cast');
});

hookBefore('drawEnt',e=>{
 if(!e.alStrikeAt||e.anim!=='atk'||G.t>e.alStrikeAt+.21)return;
 const remaining=e.alStrikeAt-G.t;
 e.af=remaining>.29?0:remaining>.045?1:remaining>-.12?2:3;
});

const AL_LOOT=Object.fromEntries(AL_FIGHTS.slice(1).map(([id])=>[AL_ENEMY(id),[]])),AL_SOURCES=new Map();
function alRegisterDrop(boss,id,ch,pity){
 const row={id,ch,pity,boss:AL_ENEMY(boss)};
 AL_LOOT[row.boss].push(row);AL_SOURCES.set(id,row);
 return row;
}
const AL_GEAR={
 55:{lv:675,name:L2('Guardia del Sandora','Sandora Guard'),boss:'one',main:SY.crema,trim:SY.morado},
 56:{lv:680,name:L2('Arenas de Rainbase','Sands of Rainbase'),boss:'croc3',main:SY.negro,trim:SY.oro}
};
const AL_SLOTS=[['head',.45,1.5],['body',1,3.5],['legs',.6,2],['feet',.35,0]];
const AL_PARTS=[L2('Capucha','Hood'),L2('Abrigo','Coat'),L2('Pantalones','Trousers'),L2('Botas','Boots')];
for(const [tier,a] of Object.entries(AL_GEAR)){
 const t=+tier;
 TIER[t]={k:'alabasta'+t,m:a.name,f:a.name,mp:a.name,fp:a.name,lv:a.lv,p:t};TIERP[t]=a.main;
 AL_SLOTS.forEach(([slot,dm,hm],i)=>{
  const id='al_'+t+'_'+slot;
  it(id,{n:AL_PARTS[i]+' · '+a.name,t:'armor',slot,tier:t,lv:a.lv,
   def:Math.round((3+a.lv*1.4+t*2)*dm*1.05),hpB:Math.round(a.lv*hm*1.05),spdB:hm?0:12,price:181000,rar:5,
   icon:['al_gear',t,i],d:L2('Armadura para todas las clases.','Armor for every class.')});
  alRegisterDrop(a.boss,id,.18,10);
 });
}
hookAround('gearVis',(next,cls,slot,t)=>{
 const a=AL_GEAR[t];
 if(!a||slot==='weapon')return next(cls,slot,t);
 const k={head:'of_headwrap',body:'drum_coat',legs:'rm_pantalon',feet:'boots'}[slot];
 return {k,m:a.main,s:a.trim,t,cover:slot==='head'?'hat':undefined};
});
hookAfter('cleanGear',(out,g)=>{
 if(g)for(const [slot] of AL_SLOTS)if(AL_GEAR[g[slot]])out[slot]=+g[slot];
 return out;
});
hookAfter('fitItems',(out,only)=>{
 for(const t of Object.keys(AL_GEAR))for(const cls of [...AP_CLASSES,'transmutador'])for(const [slot] of AL_SLOTS){
  const id=cls+':'+slot+':'+t;
  if(!only||id.includes(only))out.push({id,kind:'gear',cls,slot,t:+t});
 }
 return out;
});
hookAround('genIcon',(next,spec)=>{
 if(spec[0]!=='al_gear')return next(spec);
 const [,t,i]=spec,a=AL_GEAR[t],p=new Pix(16,16),m=a.main,s=a.trim;
 if(i===0){p.ell(8,8,5,6,m[2]);p.rect(6,6,5,3,s[3]);}
 if(i===1){p.poly([[4,3],[12,3],[14,9],[11,10],[11,14],[5,14],[5,10],[2,9]],m[2]);p.vl(8,4,9,s[3]);}
 if(i===2){p.poly([[4,3],[12,3],[13,14],[9,14],[8,8],[7,14],[3,14]],m[2]);p.hl(4,4,8,s[3]);}
 if(i===3){p.rect(3,3,4,9,m[2]);p.rect(2,10,5,4,m[2]);p.rect(9,3,4,9,m[2]);p.rect(9,10,6,4,m[2]);p.hl(3,4,10,s[3]);}
 p.outline(OUTL);return p;
});
const AL_WEAPONS=[
 ['one','guerrero',676,'Hoja de acero de Daz','Daz Steel Blade'],
 ['merry','mago',672,'Vara de las Dunas','Dune Rod'],
 ['four','arquero',670,'Arco del bateador','Slugger’s Bow'],
 ['double','asesino',675,'Púas de Doublefinger','Doublefinger’s Spikes'],
 ['bon','bardo',673,'Abanico de Bon Clay','Bon Clay’s Fan'],
 ['croc2','invocador',678,'Cetro del Sandora','Sandora Scepter'],
 ['croc3','pez',680,'Tridente de Rainbase','Rainbase Trident'],
 ['croc3','transmutador',680,'Gancho de Crocodile','Crocodile’s Hook']
];
for(const [boss,cls,lv,es,en] of AL_WEAPONS){
 const base=Object.values(ITEMS).filter(i=>i.slot==='weapon'&&i.cls===cls&&i.lv<=lv&&!i.leg&&!i.curse)
  .sort((a,b)=>b.atk-a.atk)[0];
 if(!base)continue;
 const id='al_weapon_'+cls;
 it(id,{...base,id,n:L2(es,en),lv,atk:Math.round(base.atk*1.045),rar:5,price:195000,
  d:L2('Arma de Alabasta.','Weapon from Alabasta.')});
 alRegisterDrop(boss,id,.22,8);
}
const AL_COS=[
 ['four','Bateador','Slugger',SY.verde,SY.oro],['merry','Excavadora','Digger',SY.verde,SY.crema],
 ['bon','Cisne','Swan',SY.rosa||SY.morado,SY.blanco],['double','Púas','Spikes',SY.morado,SY.celeste],
 ['one','Acero','Steel',SY.negro,SY.oro],['croc2','Lluvia','Rain',SY.marino,SY.oro],
 ['croc3','Crocodile','Crocodile',SY.negro,SY.crema]
];
for(const [boss,es,en,m,s] of AL_COS)for(const [slot,k,partEs,partEn] of [
 ['body','drum_coat','Abrigo','Coat'],['head','of_headwrap','Pañuelo','Scarf'],['legs','rm_pantalon','Pantalones','Trousers']
]){
 const id='c_al_'+boss+'_'+slot,item='cosi_'+id,n=L2(partEs+' · '+es,partEn+' · '+en);
 cosm(id,n,slot,()=>({k,m,s,cover:slot==='head'?'hat':undefined}),{src:AL_NAME+' · '+BOSSES[AL_ENEMY(boss)].n});
 it(item,{n,t:'cos',cos:id,price:28000,rar:4,icon:['hanger']});
 AL_SOURCES.set(id,alRegisterDrop(boss,item,.25,7));
}
for(const [boss,id,es,en,slot,k,m,s] of [
 ['croc2','al_robin_cowboy','Sombrero de Robin','Robin’s Hat','head','ranger',SY.morado,SY.crema],
 ['croc3','al_robin_coat','Abrigo de Robin','Robin’s Coat','body','drum_coat',SY.morado,SY.blanco],
 ['croc3','al_croc_cape','Capa de Crocodile','Crocodile’s Cape','back','cape',SY.negro,SY.crema]
]){
 const cos='c_'+id,item='cosi_'+cos,n=L2(es,en);
 cosm(cos,n,slot,()=>({k,m,s,o:m,i:s,tr:s,cover:slot==='head'?'hat':undefined}),{src:AL_NAME+' · Crocodile'});
 it(item,{n,t:'cos',cos,price:31500,rar:4,icon:['hanger']});
 AL_SOURCES.set(cos,alRegisterDrop(boss,item,.16,9));
}
function alGiveLoot(m){
 const p=G.P,counts=p.alabastaPity??={};
 for(const {id,ch,pity} of AL_LOOT[m.mid]||[]){
  if(drOwned(p,id)||id==='df683_suna'&&p.fruit==='suna')continue;
  const n=counts[id]=Math.min(pity,(counts[id]|0)+1);
  if(n<pity&&Math.random()>=Math.min(1,ch*dropEventMul()))continue;
  if(giveItem(id,1,true)){delete counts[id];lootFx(m.x,m.y,id);}
 }
 markDirty(true);
}
for(const [boss,rows] of Object.entries(AL_LOOT))BOSS_EXTRA[boss]=()=>rows.map(({id,ch,pity})=>[id,ch,
 L2('garantía en ','guaranteed in ')+Math.max(1,pity-(G.P.alabastaPity?.[id]||0))]);
hookAround('itemSources',(next,id)=>{
 const d=AL_SOURCES.get(id);
 if(!d)return next(id);
 const [,name,, ,loc]=AL_FIGHTS.find(([key])=>AL_ENEMY(key)===d.boss);
 return [[AL_NAME+' · '+name+' · '+Math.round(d.ch*100)+'% · '+L2('garantía ','guarantee ')+d.pity,{loc,m:GL_ID,t:name}]];
});
function alGuide(){
 return [
  L2('Grand Line · Desembarca en Nanohana desde nivel 670. Habla con Vivi. Completar la expedición suma una mejora permanente de tripulación, además de las anteriores.','Grand Line · Land at Nanohana from level 670 and talk to Vivi. Completing the expedition adds one permanent crew bonus on top of earlier arcs.'),
  L2('Tras la victoria final, puedes invitar a Robin desde la tumba real. Tiene cuatro técnicas de Hana Hana y ocupa una plaza del grupo de tierra.','After the final victory, invite Robin at the royal tomb. She has four Flower-Flower techniques and takes one shore slot.'),
  ...AL_FIGHTS.map(([id,name,lv,,,attack])=>name+' · '+lv+' · '+(id.startsWith('croc')?L2('Desert Spada, Sables y Desert Girasole','Desert Spada, Sables and Desert Girasole')+(id==='croc3'?' + '+L2('gancho','hook'):''):attack)+' — '+(AL_LOOT[AL_ENEMY(id)]||[]).map(({id,ch,pity})=>ITEMS[id].n+' '+Math.round(ch*100)+'% / '+(G.P&&drOwned(G.P,id)?L2('obtenido','collected'):L2('garantía en ','guaranteed in ')+Math.max(1,pity-(G.P?.alabastaPity?.[id]||0)))).join(', '))
 ];
}
function alLootGuide(){
 xMsg(AL_NAME,alGuide().map(line=>'<p>'+esc(line)+'</p>').join(''));
}
GSIS.unshift(['alabasta','☀ '+AL_NAME,alGuide,()=>({loc:AL_MOOR,m:GL_ID,t:AL_NAME})]);
LUPA_DAWN.push(['alabasta',()=>AL_NAME,alGuide,()=>({loc:AL_MOOR,m:GL_ID,t:AL_NAME})]);

const AL_TECH_SHEETS=new WeakMap();
function alTechniqueSheet(id,im){
 if(!AL_TECH_SHEETS.has(im))AL_TECH_SHEETS.set(im,alTextile(id,{img:im,fw:240,fh:160,ax:120}).img);
 return AL_TECH_SHEETS.get(im);
}
