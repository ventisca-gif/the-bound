// Little Garden uses the original Dawn terrain, crew, cinematics and inventory.
const LG_NAME = 'Little Garden', LG_REQ = MAXLV, LG_GUIDE = 'lg_dorry';
const LG_FOES = [
 ['lg_dorry','Dorry',5,'dorry',['lg_sword','lg_quake'],120,38],
 ['lg_brogy','Brogy',8,'brogy',['lg_axe','lg_quake'],120,39],
 ['lg_five','Mr. 5',10,'five',['lg_bomb','charge'],84,32],
 ['lg_valentine','Miss Valentine',11,'valentine',['lg_weight','hop'],75,29],
 ['lg_goldenweek','Miss Goldenweek',12,'goldenweek',['lg_colors','lg_paintburst'],78,28],
 ['lg_galdino','Mr. 3 · Galdino',15,'galdino',['lg_wax0','lg_wax1','lg_wax2','lg_wax3'],135,35]
];
const LG_TOP = Math.max(MAXLV,...Object.values(BOSSES).map(b=>Number(b.lv)||0).filter(n=>n<=MAXLV+50));
const LG_SITE = [[156,192],[178,179],[194,149],[218,159],[239,194],[263,186]];
const LG_RUN = {active:null};
const LG_ACTORS = ['dorry','brogy','goldenweek','galdino','five','valentine','vivi','karoo'];
const LG_ART = {actors:null, wax:null, weapons:null, atlases:new Map()};
SAVEKEYS.push('lgRuns','lgPity','lgBerth');
CREW_POW_ARCS.push(['little_garden',LG_NAME,P=>P.lgRuns||0]);

function lgLook(id) {
 const base={hair:HAIRS.negro, hairStyle:'short', outfit:'guard', main:SY.marino||SY.blanco};
 if(id==='five') Object.assign(base,{hair:HAIRS.negro,main:SY.morado,boots:SY.negro});
 if(id==='valentine') Object.assign(base,{g:'f',hair:HAIRS.rubio,main:SY.oro,boots:SY.blanco});
 if(id==='vivi') Object.assign(base,{g:'f',hair:HAIRS.azul||HAIRS.negro,hairStyle:'long',main:SY.blanco});
 return LK(base);
}

function lgAtlas(id) {
 if (LG_ART.atlases.has(id)) return LG_ART.atlases.get(id);
 const row=LG_ACTORS.indexOf(id), giant=row===0||row===1;
 if(row>=0 && LG_ART.actors) {
  const y=row*LG_ACTOR_H;
  const cells={down:[0,y],up:[LG_ACTOR_W,y],left:[2*LG_ACTOR_W,y],right:[3*LG_ACTOR_W,y]};
  const a=a47HumAtlas(LG_ART.actors,cells,LG_ACTOR_W,LG_ACTOR_H,giant?1.95:id==='goldenweek'||id==='karoo'?.88:1.1);
  a.combatWidth=giant?50:32;
  LG_ART.atlases.set(id,a);return a;
 }
 return getAtlas('little-native:'+id,()=>buildAtlas(lgLook(id),['idle','walk','atk','cast','hurt']));
}
hookAround('mobAtlasFor',(next,art)=>art?.[0]==='little_actor'?lgAtlas(art[1]):next(art));
for(const [id,name,delta,actor,moves,hp,range] of LG_FOES) {
 BOSSES[id]={n:name,lv:LG_TOP+delta,hp,atk:4.6+(delta-5)*.07,def:4.1+(delta-5)*.05,spd:delta<9?55:81,r:range,
  art:['little_actor',actor],moves,drops:[],where:LG_NAME};
 if(typeof DAWN_RETO==='object') DAWN_RETO[id]=1.5;
}
NPCS[LG_GUIDE]={n:'Dorry',title:LG_NAME,look:lgLook('dorry'),atlas:()=>lgAtlas('dorry'),
 lines:[L2('Cuando despierte el volcán, volverá a sonar nuestro duelo. Busca a Brogy en la selva.','When the volcano wakes, our duel will sound again. Look for Brogy in the jungle.')],quests:[]};

function lgPoint(M,pt) {return dawnPx([M.dawnW+pt[0],pt[1]]);}
function lgHere(M,P) {return !!(M?.garden && P && P.map===M.id && (P.x>>4)-M.dawnW>=92 && (P.x>>4)-M.dawnW<371 && (P.y>>4)>=70 && (P.y>>4)<275);}
function lgBuild(M) {
 if (!M.garden || M.garden.arcBuilt) return;
 const garden=M.garden;
 const foot=(x,y)=>!blockedFor(M,x,y,0)&&M.ter[M.I(x,y)]!==T.LAVA;
 const [x,y]=[M.dawnW+GARDEN_LANDING[0],GARDEN_LANDING[1]];
 const candidates=[];
 for(let yy=y-12;yy<=y+15;yy++)for(let xx=x-15;xx<=x+15;xx++)candidates.push([xx,yy]);
 candidates.sort((a,b)=>dist2(a[0],a[1],x,y)-dist2(b[0],b[1],x,y));
 const water=candidates.filter(([xx,yy])=>dawnSurface(M,...dawnPx([xx,yy]),22));
 const shore=candidates.find(([xx,yy])=>foot(xx,yy) && water.some(([wx,wy])=>dist2(xx,yy,wx,wy)<9**2));
 if(!shore)return;
 const moor=water.sort((a,b)=>dist2(a[0],a[1],...shore)-dist2(b[0],b[1],...shore))[0];
 garden.arcBuilt=true; garden.arcShore=dawnPx(shore); garden.arcMoor=dawnPx(moor);
 const guide=candidates.find(([xx,yy])=>foot(xx,yy)&&dist2(xx,yy,...shore)>=4&&dist2(xx,yy,...shore)<25)||shore;
 M.npcDefs.push({id:LG_GUIDE,x:guide[0],y:guide[1],face:'down'});
}
hookAfter('makeDawn',M=>{lgBuild(M);return M;});
function lgDockAction() {
 const M=G.map,P=G.P;
 if(!M?.garden?.arcBuilt||!P||P.dead||G.fading||LG_RUN.active)return null;
 if(P.dawnHelm&&dist2(P.x,P.y,...M.garden.arcMoor)<62**2)return dawnTravelStatus().open?'lg_land':'lg_locked';
 if(!P.dawnHelm&&P.lgBerth&&dist2(P.x,P.y,...M.garden.arcShore)<36**2)return 'lg_sail';
 return null;
}
function lgChangeDeck(key) {
 if(lgDockAction()!==key)return;
 transition(()=>{
  const P=G.P,M=G.map,land=key==='lg_land';
  if(land){P.lgBerth=P.dawnHelm;P.dawnHelm=null;}else{P.dawnHelm=P.lgBerth;P.lgBerth=null;}
  [P.x,P.y]=(land?M.garden.arcShore:M.garden.arcMoor);
  if((P.lgBerth||P.dawnHelm)?.kind==='galleon'){
   const [x,y]=M.garden.arcMoor;P._alvidaBerth={x,y,dir:'down'};
  }
  P.dir=land?'up':'down';P.target=null;
  updateCamera(0,true);prewarm(M);netPresence(true);markDirty(true);
  if(land)banner(LG_NAME,L2('Habla con Dorry junto al desembarco.','Talk to Dorry near the landing.'));
 });
}
XACT.lg_land=[L2('Desembarcar en Little Garden','Land at Little Garden'),'ways',()=>lgChangeDeck('lg_land')];
XACT.lg_sail=[L2('Volver al barco','Return to your ship'),'ways',()=>lgChangeDeck('lg_sail')];
XACT.lg_locked=[L2('Desembarco cerrado','Landing locked'),'ways',()=>toast(dawnLandingNotice(),'info')];
hookAround('interactTarget',next=>{
 const key=lgDockAction();
 return key?{kind:'xact',label:XACT[key][0],icon:'ways',o:{xact:key}}:next();
});
hookAfter('otherPOI',(out,M)=>{
 if(M.garden?.arcBuilt){const p=M.garden.points[0];p.name=LG_NAME;
  const old=out.find(q=>q.c==='garden'&&q.x===p.x&&q.y===p.y);if(old)old.t=LG_NAME;
  out.push({c:'garden',x:M.garden.arcMoor[0]>>4,y:M.garden.arcMoor[1]>>4,t:L2('Desembarco · Little Garden','Landing · Little Garden')});
 }
 return out;
});

function lgSceneActor(g,id,dir,x,y,height) {
 const a=NPCS[id]?npcAtlas(id):lgAtlas(id);if(!a)return;
 const w=Math.round(height*a.fw/a.fh);g.imageSmoothingEnabled=false;
 atlasBlit(g,a,a.idx.idle,DIRI[dir],x-(w>>1),y-height,w,height);
}
function lgScene(g,t,stage) {
 cnSky(g,'#284b51','#e9c186');cnR(g,'#608646',0,83,256,61);cnR(g,'#365638',0,121,256,23);
 for(let i=0;i<11;i++){const x=i*25,y=60+(i%3)*11;cnR(g,'#384c38',x,y,5,56);cnR(g,'#476948',x-8,y-6,23,11);cnR(g,'#6c8b4e',x-5,y-8,16,4);}
 if(stage===0){lgSceneActor(g,'dorry','right',69,124,86);lgSceneActor(g,'brogy','left',184,124,86);lgSceneActor(g,SHELLS_CAST_IDS.luffy,'up',125,134,34);}
 else if(stage===1){lgSceneActor(g,'galdino','left',185,130,53);lgSceneActor(g,'goldenweek','left',224,133,44);
  lgSceneActor(g,SHELLS_CAST_IDS.luffy,'right',54,134,38);lgSceneActor(g,SYRUP_USOPP,'right',91,134,37);
  if(LG_ART.wax)g.drawImage(LG_ART.wax,LG_WAX_W,LG_WAX_H,LG_WAX_W,LG_WAX_H,106,49,54,79);
  lgSceneActor(g,SHELLS_CAST_IDS.zoro,'down',121,91,28);
  lgSceneActor(g,'vivi','down',143,97,28);lgSceneActor(g,'karoo','right',33,133,28);
  lgSceneActor(g,'five','left',243,81,32);lgSceneActor(g,'valentine','left',225,87,30);
 }else{lgSceneActor(g,'dorry','right',60,119,77);lgSceneActor(g,'brogy','left',190,119,77);
  lgSceneActor(g,BAR_SANJI,'right',104,138,35);lgSceneActor(g,SYRUP_USOPP,'left',145,137,34);}
}
CN_SC.lg_duel=(g,t)=>lgScene(g,t,0);
CN_SC.lg_trap=(g,t)=>lgScene(g,t,1);
CN_SC.lg_depart=(g,t)=>lgScene(g,t,2);
const LG_SCENES={
 duel:[{s:'lg_duel',title:L2('El duelo de Elbaf','Elbaf’s Duel'),txt:L2('Dorry: El volcán da la señal. Peleamos desde hace cien años. Luffy, mira bien cómo pelea un guerrero de Elbaf.','Dorry: The volcano gives the signal. We have fought for a hundred years. Luffy, watch how an Elbaf warrior fights.')},
       {s:'lg_duel',title:'Brogy',txt:L2('Brogy: ¡Gabababa! Si quieres entender nuestro duelo, cruza el valle y prueba tu fuerza. Será un combate amistoso.','Brogy: Gabababa! If you want to understand our duel, cross the valley and prove your strength. It will be a friendly bout.')}],
 trap:[{s:'lg_trap',title:L2('El barril saboteado','The sabotaged barrel'),txt:L2('Mr. 5 puso una bomba en la bebida de Dorry. Mientras Luffy intenta detener el duelo, Mr. 3 y Miss Goldenweek preparan una trampa de cera.','Mr. 5 planted a bomb in Dorry’s drink. While Luffy tries to stop the duel, Mr. 3 and Miss Goldenweek prepare a wax trap.')},
       {s:'lg_trap',title:'Usopp',txt:L2('Usopp: ¡Nami, Zoro y Vivi están atrapados! Karoo, trae la cuerda. Si la cera se endurece, la derretiremos con fuego.','Usopp: Nami, Zoro and Vivi are trapped! Karoo, bring the rope. If the wax hardens, we’ll melt it with fire.')}],
 depart:[{s:'lg_depart',title:L2('La salida de Little Garden','Leaving Little Garden'),txt:L2('Sanji vuelve con un Eternal Pose tras engañar a Mr. 0 por el caracol. Dorry y Brogy despejan el paso con un ataque conjunto y Usopp promete volver a verlos.','Sanji returns with an Eternal Pose after fooling Mr. 0 over the snail. Dorry and Brogy clear the way with a combined strike, and Usopp promises to see them again.')}]
};

function lgEnd(run) {
 if(LG_RUN.active!==run)return;
 if(run.boss&&!run.boss.dying)run.boss.remove=true;
 if(G.P?.wp?.lg)G.P.wp=null;
 LG_RUN.active=null;
 if(G.bossBar===run.boss)showBoss(null);
}
function lgComplete(run) {
 const P=G.P;
 lgEnd(run);
 const first=!P.lgRuns;P.lgRuns=(P.lgRuns||0)+1;
 markDirty(true);
 banner(LG_NAME,first?L2('La tripulación aumenta su poder.','Your crew grows stronger.'):L2('Revancha completada.','Rematch completed.'));
 cinePlay(LG_SCENES.depart);
}
function lgNext(run) {
 if(LG_RUN.active!==run)return;
 const [id,name]=LG_FOES[run.step], M=run.map;
 const [x,y]=lgPoint(M,LG_SITE[run.step]);
 run.at=freePxNear(M,x,y,5)||[x,y];
 const p=G.P;p.wp={loc:[run.at[0]>>4,run.at[1]>>4],m:M.id,t:name,lg:true};
 banner(LG_NAME,L2('Sigue la flecha hasta ','Follow the arrow to ')+name);
}
function lgBegin(npc) {
 const P=G.P,M=G.map;
 if(npc.id!==LG_GUIDE||LG_RUN.active||!lgHere(M,P)||P.dawnHelm||P.dead)return;
 if(P.lv<LG_REQ||!P.dawnCrewJoined){typeText(L2('Regresa con tu tripulación cuando llegues al nivel ','Return with your crew at level ')+LG_REQ+'.');return;}
 closeDialog();
 const run=LG_RUN.active={map:M,step:0,boss:null,at:null};
 cinePlay(LG_SCENES.duel,()=>lgNext(run));
}
DLG_HOOKS.push((npc,opts)=>{
 if(npc?.id!==LG_GUIDE)return;
 if(LG_RUN.active)opts.push({label:L2('Abandonar expedición','Leave expedition'),icon:['talk'],fn:()=>{lgEnd(LG_RUN.active);closeDialog();}});
 else opts.unshift({label:G.P.lgRuns?L2('Repetir Little Garden','Replay Little Garden'):L2('Comenzar Little Garden','Begin Little Garden'),icon:['talk'],fn:()=>lgBegin(npc)});
});
V33_TICKS.push(()=>{
 const R=LG_RUN.active,P=G.P;
 if(!R)return;
 if(!lgHere(R.map,P)||G.map!==R.map||P.dead||P.dawnHelm){lgEnd(R);return;}
 if(R.boss?.remove&&!R.boss.dying){lgEnd(R);return;}
 if(R.boss||!R.at||dist2(P.x,P.y,...R.at)>120**2)return;
 const [id]=LG_FOES[R.step], d=BOSSES[id];
 const b=spawnMob(id,d.lv,...R.at,0,null,true);
 if(!b){lgEnd(R);return;}
 R.boss=b;R.at=null;P.wp=null;
 b.state='fight';b.mcd=1.2;b.cd=.8;b.noLeash=1;
 showBoss(b);sfx('boss');
});
hookAfter('killMob',(_,m)=>{
 const run=LG_RUN.active;
 if(run?.boss!==m)return;
 lgRewards(m);
 run.boss=null;run.step++;
 if(run.step>=LG_FOES.length){lgComplete(run);return;}
 if(run.step===2){cinePlay(LG_SCENES.trap,()=>lgNext(run));return;}
 lgNext(run);
});

const LG_WEAPONS = [
 ['lg_dorry','w_lg_sword','Espada de Dorry','Dorry’s Greatsword',.08,12,1.025],
 ['lg_brogy','w_lg_axe','Hacha de Brogy','Brogy’s Battle Axe',.07,12,1.04]
];
const LG_WARD = [
 ['lg_dorry','back','Capa violeta de Dorry','Dorry’s Purple Cape',{k:'cape',o:SY.morado,i:SY.negro,tr:SY.oro}],
 ['lg_brogy','back','Capa azul de Brogy','Brogy’s Blue Cape',{k:'cape',o:SY.marino,i:SY.negro,tr:SY.oro}],
 ['lg_brogy','legs','Bombachos de Brogy','Brogy’s Striped Trousers',{k:'sy_rayas',m:SY.oro,s:SY.negro}],
 ['lg_five','body','Abrigo de Mr. 5','Mr. 5’s Coat',{k:'sy_frac',m:SY.morado,vest:SY.negro,gold:true}],
 ['lg_valentine','body','Traje amarillo de Miss Valentine','Miss Valentine’s Yellow Outfit',{k:'sy_frac',m:SY.oro,vest:SY.blanco,gold:false}],
 ['lg_goldenweek','head','Sombrero de Miss Goldenweek','Miss Goldenweek’s Hat',{k:'of_hardhat',cover:'hat',m:SY.rojo}],
 ['lg_goldenweek','body','Blusa pintada de Miss Goldenweek','Miss Goldenweek’s Painted Blouse',{k:'sy_frac',m:SY.marino,vest:SY.blanco,gold:false}],
 ['lg_galdino','body','Chaleco rayado de Galdino','Galdino’s Striped Vest',{k:'lg_wax_vest',m:SY.marino}]
];
fitKind('body','lg_wax_vest',(p,a,s)=>{
 const {tx0,tw,torsoTop,th,side,up,cx}=a;
 for(let i=1;i<tw-1;i+=3)p.vl(tx0+i,torsoTop+1,th-2,SY.blanco[up?2:3]);
 if(!side&&!up){p.ell(cx,torsoTop+2,3,1,C('#a52656'));p.set(cx,torsoTop+2,C('#f978aa'));}
});
const LG_LOOT = Object.fromEntries(LG_FOES.map(([id])=>[id,[]]));
const LG_REWARD_IDS = new Map();
const LG_CURRENT_ATK = Math.max(...Object.values(ITEMS).filter(i=>i.slot==='weapon').map(i=>i.atk||0));
for(const [boss,id,es,en,ch,pity,mul] of LG_WEAPONS){
 const row={id,ch,pity};
 BAR_WEAPON_PX[id]={pix:new Pix(16,16),pivot:[3.5,12.5]};
 it(id,{n:L2(es,en),t:'weapon',slot:'weapon',lv:LG_REQ,tier:49,atk:Math.ceil(LG_CURRENT_ATK*mul),rar:5,
   price:125000,icon:['lg_weapon',id],d:L2('Requiere completar Little Garden. Cualquier clase puede equiparla.','Requires completing Little Garden. Any class can equip it.')});
 LG_LOOT[boss].push(row);LG_REWARD_IDS.set(id,{boss,row});
}
hookAfter('canEquip',(why,id)=>why||LG_WEAPONS.some(w=>w[1]===id)&&!G.P.lgRuns&&L2('Completa Little Garden primero.','Complete Little Garden first.')||null);
hookAround('genIcon',(next,spec)=>{
 if(spec[0]!=='lg_weapon')return next(spec);
 return BAR_WEAPON_PX[spec[1]]?.pix||next(['sword',49]);
});
for(const [boss,slot,es,en,vis] of LG_WARD){
 const cos='c_'+boss+'_'+slot,id='cosi_'+cos,n=L2(es,en),src=LG_NAME+' · '+BOSSES[boss].n;
 cosm(cos,n,slot,()=>vis,{src});
 it(id,{n,t:'cos',cos,price:34000,icon:['hanger'],rar:4,d:src});
 const row={id,cos,ch:.20,pity:8};LG_LOOT[boss].push(row);LG_REWARD_IDS.set(id,{boss,row});LG_REWARD_IDS.set(cos,{boss,row});
}
const LG_FRUIT = {id:'df683_doru',ch:.06,pity:16};
LG_LOOT.lg_galdino.push(LG_FRUIT);LG_REWARD_IDS.set(LG_FRUIT.id,{boss:'lg_galdino',row:LG_FRUIT});
function lgOwn(P,row) {
 return countItem(row.id)>0||P.equip.weapon?.id===row.id
  ||row.cos&&P.wardrobe?.includes(row.cos)||row.id===LG_FRUIT.id&&P.fruit==='doru';
}
function lgRewards(m) {
 const P=G.P;
 const counts=P.lgPity&&typeof P.lgPity==='object'&&!Array.isArray(P.lgPity)?P.lgPity:(P.lgPity={});
 for(const row of LG_LOOT[m.mid]){
  if(lgOwn(P,row))continue;
  const n=counts[row.id]=Math.min(row.pity,(Math.max(0,counts[row.id]|0))+1);
  if(n<row.pity&&Math.random()>=Math.min(1,row.ch*dropEventMul()))continue;
  if(giveItem(row.id,1,true)){delete counts[row.id];lootFx(m.x,m.y,row.id);}
 }
 markDirty(true);
}
for(const [boss,rows] of Object.entries(LG_LOOT))BOSS_EXTRA[boss]=()=>{
 const p=G.P;if(!p)return [];
 return rows.filter(r=>!lgOwn(p,r)).map(r=>[r.id,r.ch,L2('seguro en ','guaranteed in ')+Math.max(1,r.pity-(p.lgPity?.[r.id]||0))]);
};
hookAround('itemSources',(next,id)=>{
 const data=LG_REWARD_IDS.get(id);if(!data)return next(id);
 const {boss,row}=data,i=LG_FOES.findIndex(r=>r[0]===boss),M=G.maps.dawn;
 const local=LG_SITE[i],loc=[(M?.dawnW??720)+local[0],local[1]];
 return [[LG_NAME+' · '+BOSSES[boss].n+' · '+Math.round(row.ch*100)+'% · '+L2('seguro a las ','guaranteed in ')+row.pity,{loc,m:'dawn',t:LG_NAME}]];
});
GSIS.unshift(['little_garden','🕯 Little Garden',()=>[
 L2('En el Mar de Dawn, atraca con una Fruta del Diablo y habla con Dorry. La expedición se abre en nivel ','In the Dawn Sea, land with a Devil Fruit and talk to Dorry. The expedition opens at level ')+LG_REQ+'.',
 LG_FOES.map(([id])=>BOSSES[id].n+' · '+BOSSES[id].lv).join(' → '),
 L2('Repite el arco para conseguir armas, ropa y la Fruta Doru Doru. La tripulación gana poder solo al completarlo por primera vez.','Replay the arc for weapons, outfits and the Wax-Wax Fruit. Crew power increases on the first completion only.')
],()=>{const pt=G.maps.dawn?.garden?.arcMoor;return {loc:pt?[pt[0]>>4,pt[1]>>4]:[859,230],m:'dawn',t:LG_NAME};}]);

const LG_ATTACKS = {
 lg_sword:[62,.9,1.38,'#9c8ad2'],lg_axe:[70,1.05,1.48,'#efb174'],lg_quake:[82,1.3,1.60,'#e9cd91'],
 lg_bomb:[43,.78,1.36,'#f07d46',1],lg_weight:[51,1.10,1.50,'#f6d766',1],lg_colors:[52,.90,1.08,'#ed71a9',1],lg_paintburst:[58,.74,1.27,'#6cbfde',1],
 lg_wax0:[36,.64,1.15,'#e7dbee',1,0],lg_wax1:[55,1.04,1.44,'#ffeed2',1,1],
 lg_wax2:[48,.88,1.22,'#b8caea',0,2],lg_wax3:[71,1.22,1.76,'#fff0cb',1,3]
};
FAR.push('lg_bomb','lg_weight','lg_colors','lg_wax0','lg_wax3');
NEAR.push('lg_sword','lg_axe','lg_quake','lg_paintburst','lg_wax1','lg_wax2');
hookAround('bossMove',(next,m,move)=>{
 const a=LG_ATTACKS[move],run=LG_RUN.active;
 if(!a||run?.boss!==m)return next(m,move);
 const [r,dur,scale,col,atPlayer,row]=a,p=G.P;
 const x=atPlayer?p.x:m.x,y=atPlayer?p.y:m.y;
 const angle=Math.atan2(y-m.y,x-m.x);
 setAnim(m,move==='lg_colors'?'cast':'atk');mobFace(m,p.x-m.x,p.y-m.y);m.busyT=dur+.12;
 if(row!==undefined)df683Effect(DFS.doru[row],x,y,r,dur+.52,{mode:'area',angle,delay:dur});
 telegraph({shape:'circle',x,y,r,dur,col:col+'48',cb:f=>{
  if(LG_RUN.active!==run||run.boss!==m||m.dying||m.remove||G.map!==run.map)return;
  if(dist2(p.x,p.y/.6,f.x,f.y/.6)<=r*r)hurtPlayer(m.atk*scale,{lv:m.lv,slow:move==='lg_colors'?2:0});
  addFx({type:'ring',x,y,r,dur:.45,col});
  burst(x,y,20,{sp:92,up:50,g:105,life:.5,c:[col,'#ffefd7','#d7c8f2']});sfx('hit');
 }});
});

a47Load(LG_ACTOR_SHEET,im=>{
 LG_ART.actors=im;
 for(const e of G.ents){
  if(e.def?.art?.[0]==='little_actor')e.atlas=lgAtlas(e.def.art[1]);
  else if(e.id===LG_GUIDE)e.atlas=lgAtlas('dorry');
 }
});
a47Load(LG_WEAPON_SHEET,im=>{
 const c=mkCanvas(32,16),g=c.getContext('2d');g.drawImage(im,0,0);
 const data=g.getImageData(0,0,32,16).data;
 LG_WEAPONS.forEach(([,id],i)=>{
  const p=new Pix(16,16);
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){
   const k=(y*32+i*16+x)*4;
   p.d[y*16+x]=(data[k]|data[k+1]<<8|data[k+2]<<16|data[k+3]<<24)>>>0;
  }
  BAR_WEAPON_PX[id]={pix:p,pivot:[3.5,12.5]};
 });
});
a47Load(LG_WAX_SHEET,im=>{LG_ART.wax=im;});
hookAround('df683Sprite',(next,g,id,frame,x,y,w,h,alpha,phase)=>{
 const d=DF683_IDS[id];
 if(d?.kind!=='doru'||!LG_ART.wax)return next(g,id,frame,x,y,w,h,alpha,phase);
 const col=clamp(frame|0,0,3);
 g.save();try{g.imageSmoothingEnabled=false;g.globalAlpha*=alpha??1;
  g.drawImage(LG_ART.wax,col*LG_WAX_W,d.row*LG_WAX_H,LG_WAX_W,LG_WAX_H,x-w/2,y-h/2,w,h);
 }finally{g.restore();}
 return true;
});
