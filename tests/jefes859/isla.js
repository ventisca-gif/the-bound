// Pelea de verdad en la isla: J59I(isla) entra, empieza la expedición y el jugador de prueba vence a cada jefe.
var J59={res:[],d:0,m:null,t0:0,fin:0,err:[]};
function J59I(isla,menos){const P=G.P;const _gx=gainXp;
 JSETUP({lv:isla==='drum'?(menos?650:660):menos?isla==='sky'?680:670:690,...(menos?{gear:60,up:6,asc:1,evo:1,spec:0,trz:0,sr:'dragon',srF:1,srX:600}:{gear:0,up:8,asc:1,evo:1,spec:2,trz:15,sr:'vapor',srF:1,srX:900}),jobs:{mineria:40,tala:40,herreria:75}});P.equip.weapon.wx=menos?360:1000;calcStats(P);P.hp=P.S.maxhp;P.mp=P.S.maxmp;
 for(let i=0;i<3;i++)P.inv.push({id:'pocion5',q:60});
 gainXp=function(){};playerDie=function(){J59.d++;P.dead=false;P.downed=null;P.hp=P.S.maxhp;P.mp=P.S.maxmp};
 const M=isla==='sky'?null:makeGrandLine();P.dawnCrewJoined=1;P.syrupUsopp=1;P.baratieSanji=1;P.dawnCrewAshore=1;P.skyjQuest=3;J59.isla=isla;}
function J59run(){return J59.isla==='drum'?DR_RUN.active:J59.isla==='alabasta'?AL_RUN.active:SKYJ_RUN.active}
function J59pon(){const m=J59.m;J59.res.push([m.mid,m.lv,Math.round((G.t-J59.t0)*10)/10,J59.d,J59.resc,Math.round(m.maxhp),+m.def.def.toFixed(2)])}
V33_TICKS.push(dt=>{if(!J59.isla||!J59.go)return;const P=G.P;
 try{if(CINE.on){const x=document.querySelector('#cineX');CINE.t>.3&&x&&x.click();return}
 const r=J59run();if(!r){if(J59.ini){if(J59.m){J59pon();J59.m=null}J59.fin=1}return}J59.ini=1;
 if(r.finish){if(J59.m){J59pon();J59.m=null}J59.fin=1;return}
 if(!r.boss){if(J59.m){J59pon();J59.m=null}
  if(r.at){P.x=r.at[0];P.y=r.at[1]+35;}inp.jx=inp.jy=0;return}
 const m=r.boss;if(J59.m!==m){if(J59.m)J59pon();J59.m=m;J59.t0=G.t;J59.d=0;J59.h=m.hp;J59.ht=G.t;J59.at=[m.x,m.y];J59.resc=0;P.hp=P.S.maxhp;P.mp=P.S.maxmp;P.potCd=0;if(!P.srF)srSet(1)}
 if(m.dying)return;inp.jx=inp.jy=0;if(!P.srF)srSet(1);bPotion();
 if(m.hp!==J59.h){J59.h=m.hp;J59.ht=G.t}else if(G.t-J59.ht>6){J59.ht=G.t;J59.resc++;P.x=m.x+22;P.y=m.y;BOT.path=null}
 bFight(m,dt);}catch(e){J59.err.push(String(e.stack).slice(0,200));if(J59.err.length>20)J59.err.length=20}});
setInterval(()=>{if(!J59.go||!G.paused||CINE.on)return;try{closeModal()}catch(e){}try{closePanel()}catch(e){}try{closeDialog()}catch(e){}if(G.paused&&!CINE.on)G.paused=false},500);
