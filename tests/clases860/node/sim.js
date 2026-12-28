// node sim.js modo clase tag   modo: pve | s (flujo pvp) | d (duelos con los flujos de out/st_TAG_*.json)
const fs=require('fs'),vm=require('vm');const [,,modo,cls,tag]=process.argv;
const LV=(process.env.LV||'60,150,300,500,700').split(',').map(Number),PFS=(process.env.PF||'normal,prep').split(','),T=+(process.env.T||60),REP=+(process.env.REP||2);
require('./boot.js')(cls).then(async h=>{const E=h.E;vm.runInThisContext(fs.readFileSync(__dirname+'/botsrc.js','utf8'));vm.runInThisContext(fs.readFileSync(__dirname+'/setup.js','utf8'));
globalThis.__sync=dt=>h.runTo(h.now()+dt*1000);
E(`var DTH=0;playerDie=function(){DTH++;const P=G.P;P.dead=false;P.downed=null;P.hp=P.S.maxhp;P.mp=P.S.maxmp};setMap=function(){};
var _GX=gainXp,XPON=1;gainXp=function(){if(XPON)return _GX.apply(this,arguments)};
var FORMA='${process.env.FORMA||''}';var P0;for(const c of G.world.camps)c.dead=[1e9];{const M=G.world;let best=null;for(let y=16;y<M.h-16&&!best;y+=6)for(let x=20;x<M.w-20;x+=6){let ok=1,L0=M.lvl[tileAt(M,x,y)];for(let j=-6;j<=6&&ok;j+=1)for(let i=-8;i<=8;i+=1)if(blockedFor(M,x+i,y+j,L0)||M.lvl[tileAt(M,x+i,y+j)]!==L0){ok=0;break}if(ok&&x>150){best=[x,y,L0];break}}P0=[best[0]*16+8,best[1]*16+9,best[2]]}G.world.camps.length=0;G.world.bosses.length=0;blockedFor=function(){return false};
var REV=(lv)=>{const o={lv,asc:lv>=190,evo:lv>=240};return o};
function prepara(lv,pf){const P=G.P;XPON=1;if(tmActive(P)){tmApply(P,false);calcStats(P)}
 // cada nivel desde cero: atributos y habilidades
 const o=pf==='prep'?{lv,gear:0,up:10,asc:lv>=190,evo:lv>=240,spec:lv>=500?2:0,trz:lv>=250?15:0,sr:lv>=100?'dragon':null,srF:lv>=100?2:0,srX:9999,jobs:{'*':Math.min(75,lv/4|0)}}:{lv,gear:Math.round(lv*.08),up:5,asc:lv>=190,evo:lv>=240,spec:0,trz:0,jobs:{'*':Math.min(30,lv/8|0)}};
 JSETUP(o);XPON=0;if(P.srF&&P.srSlots)P.slots=P.srSlots.slice();P.buffs=[];P.buff={};P.inj=null;P.ills={};P.cds={};P.potCd=0;P.pet=null;if(P.equip.weapon)P.equip.weapon.wx=pf==='prep'?1000:0;P.wpos='';calcStats(P);P.hp=P.S.maxhp;P.mp=P.S.maxmp;P.shield=0;P.atkCd=0;P.dashCd=0;P.busy=0;P.acts=[];G.ents=G.ents.filter(e=>e.type!=='mob'&&e.type!=='proj');G.fx.length=0;P.x=P0[0];P.y=P0[1];P.L=P0[2];SUMMONS&&(SUMMONS.length=0);if(typeof captureSoul==='function'&&P.cls==='invocador'&&!(P.souls&&P.souls.length)){try{for(let i=0;i<400;i++){captureSoul({mid:'lobo',lv:lv,def:MOBS.lobo,elite:0,x:P.x,y:P.y})}}catch(e){}}
 if(FORMA&&P.cls==='transmutador'){(P.tmAdn=P.tmAdn||{})[FORMA]=1;P.tmBat=100;const h0=P.S.maxhp;P.x=P0[0];P.y=P0[1];tmApply(P,true,FORMA);if(!tmActive(P)||tmFormId(P)!==FORMA)throw new Error('sin forma '+FORMA);calcStats(P);P._h0=h0;P.hp=P.S.maxhp;P.mp=P.S.maxmp;for(const k in P.cds)if(k.startsWith('tm_'))P.cds[k]=0}
 return P.S}
function limpia(dt){__sync(dt);G.frame++;if(SCENE)SCENE=null;if(G.paused){try{closeModal()}catch(e){}G.paused=false}inp.jx=inp.jy=0;}
var CMBOT=null;
function pve(b,lv,pf){prepara(lv,pf);const P=G.P,f=bFree(G.map,P.x/16+4,P.y/16);const m=spawnMob(b,lv,f[0]*16+8,f[1]*16+8,P.L,null,true);m.map=G.map.id;BOT.boss=b;BOT.mode='boss';BOT.path=null;BOT.hm=null;BOT.potUsed=0;if(countItem('pocion5')<90)P.inv.push({id:'pocion5',q:99});DTH=0;let t0=G.t,rec=0,heal=0;const dt=1/20;let hp0=P.hp;
 while(G.t-t0<${+(process.env.TMAX||240)}&&!m.dying&&!m.remove&&m.hp>0){limpia(dt);bPotion();if(Math.hypot(P.x-P0[0],P.y-P0[1])>190){P.x=P0[0];P.y=P0[1];m.x=P0[0]+30;m.y=P0[1];BOT.path=null}let t=m;for(const e of G.ents)if(e.type==='mob'&&e!==m&&!e.dying&&!e.boss&&!e.remove&&!e.friendly&&Math.hypot(e.x-P.x,e.y-P.y)<60&&e.hp<P.S.atk*4)t=e;
  const h1=P.hp;try{bFight(t,dt);if(CMBOT)CMBOT(t,dt)}catch(e){BOT.why[String(e.stack).slice(0,160)]=1}try{update(dt)}catch(e){BOT.why['U'+String(e.stack).slice(0,200)]=1}rec+=Math.max(0,h1-P.hp);if(P.hp<=0&&!P.dead){}}
 const T=G.t-t0,r={lv,pf,b,t:+T.toFixed(1),frac:+(1-Math.max(0,m.hp)/m.maxhp).toFixed(3),d:DTH,pot:BOT.potUsed,rec:+(rec/P.S.maxhp).toFixed(2),atk:P.S.atk,hp:P.S.maxhp,def:P.S.def,cm:typeof CM!=='undefined'?JSON.stringify(CM.n||0):''};m.remove=true;return r}
// ---------- PvP
netOnline=function(){return true};netPresence=function(){};
var RIV=null;pvpTargets=function(){return RIV?[RIV]:[]};
function pvps(lv,pf,stream,T,seed){prepara(lv,pf);const P=G.P,C=CLASSES[P.cls],mel=C.range<60,D=FORMA?${+(process.env.DD||22)}:mel?20:85;PVP.on=true;PVP.out=[];PVP.lastHit.clear();RIV={id:'riv',name:'Rival',map:P.map,x:P.x+D,y:P.y,L:P.L,lv,pvp:true,dir:'left',hist:[]};G.remote.set('riv',RIV);
 let t0=G.t,sq=PVP.seq,out=[],si=0,dt=1/20,muere=0,nd=0,nxD=1;const hx=P.S.maxhp;P.pvpT=G.t;
 while(G.t-t0<T){limpia(dt);const t=G.t-t0;RIV.x=P0[0]+D+Math.sin(t*1.7)*8;RIV.y=P0[1]+Math.sin(t*2.3)*14;P.pvpT=G.t;P.combatT=G.t;
  // orientarse al rival y mantener la distancia de su clase
  const dx=RIV.x-P.x,dy=RIV.y-P.y,d=Math.hypot(dx,dy);if(!(P.dashT>0)){if(d>D+6){inp.jx=dx/d;inp.jy=dy/d}else if(d<D-14&&!mel){inp.jx=-dx/d;inp.jy=-dy/d}else P.dir=dirFromVec(dx,dy)}
  if(CMBOT)CMBOT(RIV,dt);
  // esquiva: ve venir el golpe la mitad de las veces y con la recarga lista
  if(stream){const nx=stream[si];if(nx&&nx[0]-t<.12&&nx[0]-t>0&&!(P.dashCd>0)&&nx[1]>hx*.012&&!(nx._v)){nx._v=1;if(Math.random()<.35){dodgeRoll();nd++}}}
  if(FORMA&&tmActive(P))P.tmBat=100;
  if(FORMA&&tmActive(P)){if(!(P.busy>0)){BOT.sk=(BOT.sk||0)-dt;let done=0;const S_=tmSet(P,FORMA);if(BOT.sk<=0)for(let i=0;i<S_.t.length;i++){const te=S_.t[i],key=tmKey(S_,i);if(!te||P.cds[key]>0||P.mp<tmCost(P,te)||(te.sim&&te.sim.heal&&P.hp>hx*.75))continue;tmAttack(P,i);if(P.cds[key]>0){BOT.sk=.3;done=1;break}}if(!done&&!(P.atkCd>0)&&d<46)tmAttack(P,-1)}}
  else if(!(P.busy>0)){let done=0;BOT.sk=(BOT.sk||0)-dt;if(BOT.sk<=0){for(let i=0;i<4;i++){const id=P.slots[i];if(!id||P.cds[id]>0||(BOT.nof&&BOT.nof[id]>G.t))continue;const s=SK[id],k=s.eff.k;if(P.mp<s.mp)continue;if((k==='heal'||k==='shield')&&P.hp>P.S.maxhp*.75)continue;if(['summon','kingsoul'].includes(k)&&SUMMONS.length>=3)continue;const c0=P.cds[id]||0;useSkill(i);if((P.cds[id]||0)>c0){BOT.sk=.45;done=1;break}else (BOT.nof=BOT.nof||{})[id]=G.t+15}}
   if(!done&&!(P.atkCd>0)&&d<(mel?C.range+10:C.range))basicAttack()}
  try{update(dt)}catch(e){BOT.why['U'+String(e.stack).slice(0,200)]=1}
  for(const o of PVP.out)if(o.s>sq){sq=o.s;out.push([+(G.t-t0).toFixed(2),Math.min(99999,o.d),o.d])}
  if(stream){while(si<stream.length&&stream[si][0]<=G.t-t0){hurtPlayer(stream[si][1],{pvp:'Rival',lv});si++}if(DTH>0){muere=G.t-t0;break}if(si>=stream.length){for(const s of stream)delete s._v;const off=T;stream=stream.map(s=>[s[0]+${T},s[1]]).slice();si=0;stream=stream}}}
 G.remote.delete('riv');PVP.on=false;return{h0:P._h0,out,muere,hp:hx,nd,atk:P.S.atk,def:P.S.def,rest:P.hp/P.S.maxhp,slots:P.slots.join()}}
`);
if(process.env.PRE)E(fs.readFileSync(process.env.PRE,'utf8'));
const res=[];
if(modo==='pve'){const BB=E(`(()=>{const o={};for(const lv of ${JSON.stringify(LV)}){let b=null;for(const k in BOSSES){const B=BOSSES[k];if(!B.moves||/^(exp|sv|tmb|krampus)/.test(k)||(lv<=500&&DAWN_RETO[k]))continue;const d=Math.abs(B.lv-lv);if(!b||d<b[1])b=[k,d]}o[lv]=b[0]}return o})()`);if(process.env.BOSS)for(const lv of LV)BB[lv]=process.env.BOSS;
 for(const lv of LV)for(const pf of PFS)for(let i=0;i<REP;i++){const r=E(`pve('${BB[lv]}',${lv},'${pf}')`);res.push(r);if(process.env.V)console.log(JSON.stringify(r));await h.tick()}
 fs.writeFileSync(`out/pve_${tag}_${cls}.json`,JSON.stringify(res));}
else if(modo==='s'){const o={};for(const lv of LV)for(const pf of PFS){E('DTH=0');const r=E(`pvps(${lv},'${pf}',null,${T},1)`);const s=r.out.reduce((a,x)=>a+x[1],0),s2=r.out.reduce((a,x)=>a+x[2],0);o[lv+pf]=r;console.log(cls,lv,pf,'golpes',r.out.length,'dps',Math.round(s/T),'sin tope',Math.round(s2/T),'vida',r.hp,'antes',r.h0,'def',r.def,'atk',r.atk,r.slots,'cm',E("typeof CM!=='undefined'?JSON.stringify(CM.n):''"));await h.tick()}fs.writeFileSync(`out/st_${tag}_${cls}.json`,JSON.stringify(o));}
else if(modo==='e'){const CL='guerrero,pez,asesino,mago,arquero,bardo,invocador'.split(','),REF=JSON.parse(fs.readFileSync('out/ref.json'));const o={};for(const lv of LV)for(const pf of PFS){const R=REF[lv+pf]*.42*1.9;let ts=[];for(let i=0;i<REP;i++){globalThis.__ST=[];for(let t=.5;t<300;t+=.42)__ST.push([t,Math.round(R*(.6+Math.random()*.8))]);E('DTH=0');const r=E(`pvps(${lv},'${pf}',__ST,180,1)`);ts.push(r.muere||180)}o[lv+pf]=ts.reduce((a,c)=>a+c,0)/ts.length;await h.tick()}fs.writeFileSync(`out/eh_${tag}_${cls}.json`,JSON.stringify(o));console.log(cls,JSON.stringify(o),E("typeof CM!=='undefined'?JSON.stringify(CM.n):''"))}
else{const CL=(process.env.CLS||'guerrero,pez,asesino,mago,arquero,bardo,invocador,transmutador').split(',');const o={};const SS={};for(const b of CL)SS[b]=JSON.parse(fs.readFileSync(`out/st_${b.includes('/')?b.replace('/','_')+'_transmutador':(process.env.STAG||tag)+'_'+b}.json`));
 // los niveles van de menor a mayor: el personaje no puede bajar de nivel dentro de una misma pasada
 for(const lv of LV)for(const pf of PFS)for(const b of CL){let ts=[];for(let i=0;i<REP;i++){globalThis.__ST=JSON.parse(JSON.stringify(SS[b][lv+pf].out));E('DTH=0');const r=E(`pvps(${lv},'${pf}',__ST,${process.env.CAP||240},1)`);ts.push(r.muere||+(process.env.CAP||240))}o[b+'|'+lv+pf]=ts.reduce((a,c)=>a+c,0)/ts.length;await h.tick()}fs.writeFileSync(`out/du_${tag}_${cls}.json`,JSON.stringify(o));}
console.log(cls,modo,'listo',E('JSON.stringify(BOT.why)').slice(0,500));for(const [k,n] of [...h.errs].slice(0,5))console.log('ERR',n,k);process.exit()}).catch(e=>{console.log(cls,'FALLO',e.stack.slice(0,900));process.exit(1)});
