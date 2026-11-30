// 6.83: five fruits, twenty techniques. Uses DFR/DFS, inventory, ranks, slots and existing stats.
const DF683={
 doru:{n:'Doru Doru',en:'Wax-Wax',ic:'🕯',type:'Paramecia',color:'#e4dcfb',shade:'#79749a',light:'#fff3da',owner:'Mr. 3'},
 hie:{n:'Hie Hie',en:'Ice-Ice',ic:'❄',type:'Logia',color:'#8feaff',shade:'#477cac',light:'#edfcff',owner:'Kuzan'},
 goro:{n:'Goro Goro',en:'Rumble-Rumble',ic:'⚡',type:'Logia',color:'#87cfff',shade:'#5362c0',light:'#f2ffff',owner:'Enel'},
 suna:{n:'Suna Suna',en:'Sand-Sand',ic:'🏜',type:'Logia',color:'#d5a96b',shade:'#986632',light:'#ffe4b2',owner:'Crocodile'},
 nikyu:{n:'Nikyu Nikyu',en:'Paw-Paw',ic:'🐾',type:'Paramecia',color:'#e8b9f2',shade:'#8865b2',light:'#fff3ff',owner:'Kuma'},
 ito:{n:'Ito Ito',en:'String-String',ic:'🕸',type:'Paramecia',color:'#f0b4d8',shade:'#975580',light:'#fff7ff',owner:'Doflamingo'}
};
// [id, ES, EN, cooldown, mana, multiplier per hit, multiplier/rank, hits, description ES/EN]
const DF683_ROWS={
 doru:[
 ['doru_gota','Proyectil de cera','Wax Shot',6,22,2.7,.13,1,'Lanza cera endurecida por delante y ralentiza a enemigos comunes.','Send hardened wax ahead, slowing ordinary foes.'],
 ['doru_vela','Servicio de Velas','Candle Service',13,32,1.45,.085,2,'Dos pulsos en la zona de la vela inmovilizan brevemente a enemigos comunes.','Two pulses at the candle briefly root ordinary foes.'],
 ['doru_muro','Muro de Cera','Wax Wall',22,38,1.55,.08,1,'Un muro de cera absorbe hasta el 15 % de tu vida máxima contra monstruos durante cinco segundos y rechaza enemigos cercanos.','A wax wall absorbs up to 15% of max HP from monsters for five seconds and repels nearby foes.'],
 ['doru_campeon','Campeón de Cera','Candle Champion',29,54,4.7,.23,1,'El Campeón de Cera lanza un puñetazo de frente que empuja a enemigos comunes.','The Candle Champion throws a frontal punch that knocks ordinary foes back.']
 ],
 hie:[
 ['hie_sable','Ice Saber · Sable de Hielo','Ice Saber',6,20,2.5,.12,1,'Corte frontal de hielo que ralentiza a los enemigos comunes.','A frontal ice slash that slows ordinary enemies.'],
 ['hie_faisan','Ice Block · Pheasant Beak','Ice Block · Pheasant Beak',10,28,3,.14,1,'Un faisán de hielo atraviesa la línea frontal y congela brevemente a los comunes.','An ice pheasant pierces the front line and briefly freezes ordinary enemies.'],
 ['hie_tiempo','Ice Time · Tiempo de Hielo','Ice Time',14,34,2.2,.11,1,'Cristales en el punto señalado: inmovilizan a los comunes; los jefes resisten el control.','Crystals at the marked point pin ordinary foes; bosses resist control.'],
 ['hie_edad','Ice Age · Era de Hielo','Ice Age',28,54,1.1,.055,4,'Cuatro oleadas de escarcha en una zona amplia. Ralentizan sin cambiar el terreno ni crear caminos sobre el mar.','Four frost pulses in a wide area. They slow foes without changing terrain or making sea paths.']
 ],
 goro:[
 ['goro_sango','Sango · Descarga','Sango · Discharge',6,21,2.45,.12,1,'Un rayo ramificado cruza la línea frontal.','A branching lightning bolt crosses the front line.'],
 ['goro_elthor','El Thor · Juicio del Cielo','El Thor',12,30,3.25,.16,1,'Marca un punto y descarga un pilar eléctrico. Aturde brevemente a los comunes.','Mark a point and discharge a lightning pillar, briefly stunning ordinary foes.'],
 ['goro_dragon','Jamboule · Dragón del Trueno','Jamboule · Thunder Dragon',16,38,3.6,.18,1,'Un dragón eléctrico atraviesa la línea y alcanza a todos los enemigos de su recorrido.','A lightning dragon pierces every enemy along its line.'],
 ['goro_raigo','Raigo · Esfera del Trueno','Raigo',30,58,5.1,.25,1,'Una esfera cargada explota tras una advertencia, con gran daño de área.','A charged sphere explodes after a warning, dealing heavy area damage.']
 ],
 suna:[
 ['suna_spada','Desert Spada · Espada del Desierto','Desert Spada',7,22,2.6,.13,1,'Una cuchilla de arena recorre la línea frontal.','A sand blade sweeps the front line.'],
 ['suna_sables','Sables · Tormenta de Arena','Sables',12,29,1,.05,3,'Un tornado golpea tres veces en el punto señalado y ralentiza a los comunes.','A tornado hits the marked area three times and slows ordinary foes.'],
 ['suna_girasole','Desert Girasole · Arena Movediza','Desert Girasole',16,34,2.15,.11,1,'Un remolino de arena atrapa brevemente a los comunes; no modifica las colisiones del mapa.','A sand vortex briefly traps ordinary foes without modifying map collisions.'],
 ['suna_muerte','Ground Death · Muerte del Suelo','Ground Death',29,55,4.7,.23,1,'Una onda de desecación estalla en un área amplia. Los jefes reciben daño pero resisten el empuje.','A desiccation wave bursts over a wide area. Bosses take damage but resist knockback.']
 ],
 nikyu:[
 ['nikyu_pad','Pad Ho · Cañón de Presión','Pad Cannon',6,20,2.45,.12,1,'Una huella de aire comprimido atraviesa la línea y empuja a los comunes.','A compressed-air paw pierces the line and pushes ordinary foes.'],
 ['nikyu_tsuppari','Tsuppari Pad Ho · Ráfaga','Tsuppari Pad Cannon',13,31,.66,.033,6,'Seis ráfagas de presión en la dirección del ataque.','Six pressure bursts in the attack direction.'],
 ['nikyu_guardia','Repulsión · Barrera de Almohadilla','Repulsion Guard',22,35,1.65,.08,1,'Empuja a los cercanos y protege contra monstruos durante 5 s, hasta el 15 % de tu vida máxima. El PvP atraviesa esta barrera.','Push nearby foes and guard against monsters for 5 seconds, up to 15% max HP. PvP pierces this barrier.'],
 ['nikyu_ursus','Ursus Shock · Impacto del Oso','Ursus Shock',31,58,4.9,.24,1,'Comprime el aire y lo libera como una gran explosión tras una advertencia.','Compress air and release a large explosion after a warning.']
 ],
 ito:[
 ['ito_cinco','Goshikito · Hilos de Cinco Colores','Five-Color Strings',7,22,.52,.026,5,'Cinco cortes de hilo en la dirección del ataque.','Five thread cuts in the attack direction.'],
 ['ito_overheat','Overheat · Látigo Ardiente','Overheat',12,30,3.65,.18,1,'Un látigo de hilo comprimido atraviesa la línea frontal.','A compressed-thread whip pierces the front line.'],
 ['ito_parasito','Parasite · Hilos de Control','Parasite',17,35,1.85,.09,1,'Hilos que inmovilizan brevemente a los comunes en el punto marcado; los jefes resisten.','Threads briefly root ordinary foes at the marked point; bosses resist.'],
 ['ito_sagrados','God Thread · Hilos Sagrados','God Thread',32,59,.64,.032,8,'Dieciséis puntas de hilo convergen en ocho impactos de área. Adaptación jugable de la técnica de Doflamingo.','Sixteen thread tips converge in eight area impacts. A gameplay adaptation of Doflamingo’s technique.']
 ]
};
const DF683_IDS={},DF683_KEYS=Object.keys(DF683).filter(k=>k!=='doru');
for(const [kind,D] of Object.entries(DF683)){
 D.item='df683_'+kind;D.rank=3;D.colors=[D.shade,D.color,D.light];
 D.desc=L2('Cuatro técnicas de '+D.n+' inspiradas en '+D.owner+'. El daño usa tu ataque total, rango de fruta y bono de habilidades.','Four '+D.en+' techniques inspired by '+D.owner+'. Damage uses total attack, fruit rank and skill bonus.');
 DFR[kind]={...D,n:L2(D.n,D.en)};DF_TAB_TYPE[kind]=D.type;
 DFS[kind]=DF683_ROWS[kind].map(([id,es,en,cd,mp,m,mr,hits,desc,text],row)=>{
  DF683_IDS[id]={kind,row,hits};
  sk(id,'fruta',0,0,L2(es,en),'act',500,null,{mp,cd,icon:['df683skill',id],eff:{k:id,m,mr},fruit:1,max:10,d:L2(desc,text)+' '+L2('Potencia por impacto: {m}% del ataque total.','Power per hit: {m}% of total attack.')});return id;
 });
 it(D.item,{n:L2('Fruta ','Fruit: ')+D.n,t:'cons',stack:true,price:0,icon:[D.item],rar:5,d:D.desc});
}
function df683Power(P,id,rank=dfRank()) {const e=SK[id].eff;return P.S.atk*(e.m+e.mr*(rank-1))*(1+(P.S.skillP||0)/100);}
function df683Ready(P){return dfNewCombatReady(P)&&!P.spect&&!P.ghost&&!P.job&&!P.fishing;}
hookBefore('useSkill',slot=>{const P=G.P,id=P?.slots?.[slot],D=DF683_IDS[id];if(D&&(P.fruit!==D.kind||!df683Ready(P)||G.paused))return HOOK_SKIP;});
// Reuse the native casting path: ownership, mana, cooldowns and learned rank remain authoritative.
hookAround('dfCast',(next,id)=>{const D=DF683_IDS[id];if(!D)return next(id);if(G.P?.fruit===D.kind&&df683Ready(G.P))df683Cast(id);});
function df683Circle(M,x,y,r,dmg,control={},monsterMul=1){
 dfNewHitCircle(M,x,y,r,dmg*monsterMul,m=>m.boss?{}:control);
 pvpCircle(x,y,r,dmg);
}
function df683Sweep(M,x,y,a,length,width,dmg,control={},monsterMul=1){
 const dx=Math.cos(a),dy=Math.sin(a);
 // Share the same shape for monsters and consenting PvP targets.
 for(const m of G.ents){if(!dfNewMob(m,M))continue;const px=m.x-x,py=m.y-y,along=px*dx+py*dy,across=px*dy-py*dx;
  if(along>=-8&&along<=length+(m.rad||6)&&Math.abs(across)<=width+(m.rad||6))hitMob(m,dmg*monsterMul,m.boss?{}:control);
 }
 if(pvpOn())for(const r of pvpTargets()){const px=r.x-x,py=r.y-y,along=px*dx+py*dy,across=px*dy-py*dx;if(along>=-8&&along<=length+7&&Math.abs(across)<=width+7)pvpHit(r,dmg);}
}
function df683Line(M,x,y,a,length){for(let n=16;n<=length;n+=8){const px=x+Math.cos(a)*n,py=y+Math.sin(a)*n;if(blockedFor(M,px>>4,py>>4,G.P.L||0))return Math.max(8,n-8);}return length;}
function df683Effect(id,x,y,r,dur,extra={},broadcast=true){
 addFx({type:'df683',id,x,y,r,dur,...extra});
 if(broadcast)nfxPush({k:'df683',id,x:nfxNum(x),y:nfxNum(y),r,dur,angle:extra.angle,length:extra.length,mode:extra.mode,delay:extra.delay,follow:extra.follow?1:0});
}
function df683Cast(id){
 const P=G.P,M=G.map,D=DF683_IDS[id],kind=D.kind,damage=df683Power(P,id),x=P.x,y=P.y;
 const target=nearestMob(x,y,170,m=>dfNewMob(m,M)),[dx,dy]=DIRV[P.dir]||DIRV.down;
 const angle=target?Math.atan2(target.y-y,target.x-x):Math.atan2(dy,dx);
 if(target)P.dir=dirFromVec(target.x-x,target.y-y);
 const tx=target?.x??x+Math.cos(angle)*75,ty=target?.y??y+Math.sin(angle)*75;
 const monsterMul=kind==='goro'&&goroAmaruActive(P)?GORO_AMARU.bonus:1;
 const valid=()=>G.P===P&&G.map===M&&P.fruit===kind&&df683Ready(P);
 const later=(t,fn)=>delayAct(t,()=>{if(valid())fn();});
 const burstAt=(px,py,n=9)=>burst(px,py-8,n,{sp:85,up:22,g:50,life:.35,c:DF683[kind].colors});
 const line=(length,width,delay,control={},visual='line')=>{const len=df683Line(M,x,y,angle,length);df683Effect(id,x,y,width,.65,{angle,length:len,mode:visual,delay});later(delay,()=>{df683Sweep(M,x,y,angle,len,width,damage,control,monsterMul);burstAt(x+Math.cos(angle)*len,y+Math.sin(angle)*len);sfx('hit');});};
 const area=(r,delay,control={},hits=1,interval=.55,dur=delay+(hits-1)*interval+.45)=>{df683Effect(id,tx,ty,r,dur,{mode:'area',delay});for(let i=0;i<hits;i++)later(delay+i*interval,()=>{df683Circle(M,tx,ty,r,damage,control,monsterMul);burstAt(tx,ty,i%2?5:9);sfx('hit');});};
 setAnim(P,'cast');P.busy=.32;
 switch(id){
 case 'doru_gota':line(152,18,.22,{slow:1.5});break;
 case 'doru_vela':area(47,.45,{root:.95},2,.62);break;
 case 'doru_muro':
  P.df683GuardUntil=G.t+5;P.df683GuardHP=Math.round(P.S.maxhp*.15);
  df683Circle(M,x,y,44,damage,{kb:115});df683Effect(id,x,y,36,5,{mode:'guard',follow:P});sfx('buff');break;
 case 'doru_campeon':setAnim(P,'atk');P.busy=.65;line(127,33,.39,{kb:160});break;
 case 'hie_sable':setAnim(P,'atk');line(95,29,.2,{slow:1.8});break;
 case 'hie_faisan':line(170,18,.3,{freeze:.7});break;
 case 'hie_tiempo':area(34,.35,{freeze:1.25});break;
 case 'hie_edad':area(88,.5,{slow:1.4},4,.6);break;
 case 'goro_sango':line(153,19,.19);break;
 case 'goro_elthor':area(43,.43,{stun:.55});break;
 case 'goro_dragon':line(175,23,.32);break;
 case 'goro_raigo':P.busy=.9;area(82,.9,{},1,.5,1.45);break;
 case 'suna_spada':line(158,19,.25);break;
 case 'suna_sables':area(43,.35,{slow:1.1},3,.48);break;
 case 'suna_girasole':area(48,.42,{root:1.2,slow:1.5});break;
 case 'suna_muerte':P.busy=.7;area(84,.72,{kb:110});break;
 case 'nikyu_pad':line(160,22,.25,{kb:120});break;
 case 'nikyu_tsuppari':{
  P.busy=.8;const len=df683Line(M,x,y,angle,163);df683Effect(id,x,y,24,1.12,{angle,length:len,mode:'volley',delay:.12});
  for(let i=0;i<6;i++)later(.12+i*.15,()=>df683Sweep(M,x,y,angle+(i%2?.025:-.025),len,19,damage,{kb:30}));break;
 }
 case 'nikyu_guardia':
  P.df683GuardUntil=G.t+5;P.df683GuardHP=Math.round(P.S.maxhp*.15);
  df683Circle(M,x,y,46,damage,{kb:145});df683Effect(id,x,y,34,5,{mode:'guard',follow:P});sfx('buff');break;
 case 'nikyu_ursus':P.busy=.95;area(86,.95,{kb:140},1,.5,1.5);break;
 case 'ito_cinco':{
  setAnim(P,'atk');P.busy=.55;const len=df683Line(M,x,y,angle,137);df683Effect(id,x,y,28,.9,{angle,length:len,mode:'volley',delay:.1});
  for(let i=0;i<5;i++)later(.1+i*.14,()=>df683Sweep(M,x,y,angle,len,25,damage));break;
 }
 case 'ito_overheat':line(180,13,.26);break;
 case 'ito_parasito':area(32,.4,{root:1.55});break;
 case 'ito_sagrados':P.busy=.7;area(68,.5,{},8,.26,2.9);break;
 }
 uiDirty.hud=true;
}
function df683Clear(P){if(!P)return;P.df683GuardUntil=0;P.df683GuardHP=0;G.fx=G.fx.filter(f=>f.type!=='df683'||f.net||f.follow&&f.follow!==P);}
hookAfter('dfClearNewEffects',(_,P)=>df683Clear(P));
hookBefore('initPlayerRuntime',P=>{if(P){P.df683GuardUntil=0;P.df683GuardHP=0;}});
hookAround('dfNewAbsorb',(next,P,src,damage)=>{const left=next(P,src,damage);if(!['nikyu','doru'].includes(P.fruit)||(P.df683GuardUntil||0)<=G.t||!P.df683GuardHP||src?.pvp||!dfNewCombatReady(P))return left;const n=Math.min(left,P.df683GuardHP);P.df683GuardHP-=n;return left-n;});
// Extend existing transient animation events; never serialize callbacks or damage from a remote client.
hookAround('nfxPlay',(next,r,ev)=>{
 if(ev?.k!=='df683')return next(r,ev);if(!Object.prototype.hasOwnProperty.call(DF683_IDS,ev.id)||!G.map||r.map!==G.map.id||ev.m!==G.map.id)return;
 const x=clamp(+ev.x||0,0,G.map.w*16),y=clamp(+ev.y||0,0,G.map.h*16),radius=clamp(+ev.r||20,6,100),dur=clamp(+ev.dur||.6,.15,5);
 const mode=['line','volley','area','guard'].includes(ev.mode)?ev.mode:'area';
 df683Effect(ev.id,x,y,radius,dur,{mode,net:1,angle:Number.isFinite(ev.angle)?ev.angle:undefined,length:clamp(+ev.length||100,8,180),delay:clamp(+ev.delay||0,0,1),follow:ev.follow?r:null},false);
});
hookAfter('extraPresence',(_,o)=>{o.df683=DF683[G.P?.fruit]?G.P.fruit:null;o.df683g=['nikyu','doru'].includes(G.P?.fruit)&&G.P.df683GuardHP>0&&G.P.df683GuardUntil>G.t?1:0;});
hookAfter('extraRecv',(_,r,pr)=>{r.df683=typeof pr.df683==='string'&&Object.prototype.hasOwnProperty.call(DF683,pr.df683)?pr.df683:null;r.df683g=pr.df683g===1&&['nikyu','doru'].includes(r.df683);});
// Same discovery slot, alert, map marker, pick-up and inventory as every other Dawn fruit.
hookAround('dfTrySpawn',(next)=>{
 const P=G.P,M=G.map,due=!!P&&M?.id==='dawn'&&!P.dead&&!DF_SPAWN.f&&G.t-DF_SPAWN.t>=45;
 const result=next();if(!due||DF_SPAWN.f||!dfHas())return result;
 const eligible=DF683_KEYS.filter(k=>P.fruit!==k&&!countItem(DF683[k].item));
 if(eligible.length&&Math.random()<.25){const kind=eligible[Math.min(eligible.length-1,Math.floor(Math.random()*eligible.length))],F=dfNewDiscovery(P,M,kind);if(F){DF_SPAWN.f=F;dfAnnouncement(F);}}
 return result;
});
hookAround('dfTabHow',(next,kind)=>{if(!DF683[kind])return next(kind);const F=DF_SPAWN.f,live=F?.kind===kind&&G.t-F.t<240?F:null;return {
 where:L2('Tierra firme en las islas accesibles del Mar de Dawn.','Dry land on accessible Dawn Sea islands.'),
 chance:L2('Cada 45 s: si no apareció otra fruta, 25 % para sortear una de estas cinco que no lleves ni hayas comido. Dura 4 min.','Every 45 seconds: if no other fruit spawned, 25% to draw one of these five that you neither carry nor ate. It lasts 4 minutes.'),
 extra:L2('Necesitas permiso de desembarco. Aviso y marca en el mapa. Shanks la retira con Voluntad 3 o al ganar su duelo.','Landing permission required. Alert and map marker. Shanks removes it at Will rank 3 or after winning his duel.'),live,
 wp:live?{loc:[live.x>>4,live.y>>4],m:'dawn',t:DFR[kind].n}:null
 };});
GSIS.unshift(['fruits683','🍇 '+L2('Cinco frutas nuevas y su poder','Five new fruits and their power'),()=>[
 ...DF683_KEYS.map(k=>DF683[k].n+' · '+DF683[k].owner+' · '+DFS[k].map(id=>SK[id].n).join(' / ')),
 L2('Daño por impacto = ataque total × multiplicador de la técnica según rango × (1 + bono de habilidades / 100). El rango va de 1 a nivel 500 a 10 a nivel 590. El ataque ya incluye nivel, atributos, equipo, mejoras y despertares. Las armaduras con bonos ofensivos cuentan en esas estadísticas.','Damage per hit = total attack × rank-based technique multiplier × (1 + skill bonus / 100). Rank runs from 1 at level 500 to 10 at 590. Attack already includes level, attributes, equipment, upgrades and awakenings. Armour with offensive bonuses contributes through those stats.'),
 L2('Las transformaciones conservan sus bonos de ataque; las subrazas usan la mezcla existente de dos técnicas de forma y dos de fruta. El Transmutador conserva sus botones de forma y puede usar las frutas equipadas en la barra normal.','Transformations retain their attack bonuses; subraces use the existing two-form/two-fruit technique mix. Transmutador keeps form buttons and can use fruit techniques equipped on the normal bar.'),
 L2('Se comen en el inventario. Solo una fruta a la vez. El agua mantiene su penalización y Shanks permite cambiar de poder. Las duraciones, áreas y daño son adaptaciones de juego.','Eat from inventory. One fruit at a time. Water retains its penalty and Shanks lets you change power. Durations, areas and damage are gameplay adaptations.')
],()=>null]);
