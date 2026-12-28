// jugador listo para pelear: o={lv,gear(niveles por debajo),up,asc,evo,spec,trz,sr,srF,srX,fus,fus2,titan,titanM,jobs,books,...}
function JSETUP(o){const P=G.P,N=o.lv;for(const id in QUESTS)if(QUESTS[id].lv<=N-3)P.quests.done[id]=1;let g=2000;while(P.lv<N&&g--)gainXp(xpToNext(P.lv)-P.xp);
 P.app.asc=o.asc?1:0;P.evo=o.evo?P.cls:null;P.spec=o.spec?SPECS[P.cls][o.spec-1][0]:null;bPts();
 for(const j in P.jobs)P.jobs[j].lv=1;for(const j in (o.jobs||{}))if(j==='*')for(const k in P.jobs)P.jobs[k].lv=o.jobs[j];else if(P.jobs[j])P.jobs[j].lv=o.jobs[j];
 for(const sl of ['weapon','body','head','legs','feet','neck','acc']){let b=null;for(const id in ITEMS){const i=ITEMS[id];if(i.slot!==sl||i.t==='cos'||canEquip(id)||(i.lv||1)>N-(o.gear||0)||/^(sv_|rz|wc_|lw_|wv_|wlz|av_)/.test(id)||!(sl==='acc'||sl==='neck'||/^(w_|[hblf]_|al_|dr_|skyj_staff_)/.test(id)))continue;if(!b||bSc(id)>bSc(b))b=id}if(b)P.equip[sl]={id:b,up:/acc|neck/.test(sl)?0:(o.up===undefined?8:o.up)}}
 {let bw=null,ba=-1;for(const id in ITEMS){const i=ITEMS[id];if(i.slot!=='weapon'||canEquip(id)||(i.lv||1)>N-(o.gear||0)||(i.lv||1)<Math.min(500,N-200)||!/^(w_|al_|dr_|skyj_staff_)/.test(id))continue;P.equip.weapon={id,up:o.up===undefined?8:o.up};calcStats(P);if(P.S.atk>ba){ba=P.S.atk;bw=id}}P.equip.weapon={id:bw,up:o.up===undefined?8:o.up}}
 P.trz=o.trz?{lv:o.trz,xp:0}:null;P.books={};for(const b of TBOOKS.slice(0,0))P.books[b[0]]=1;if(o.books)for(const b of TBOOKS)P.books[b[0]]=1;
 P.srOwn=Object.keys(SR);P.srXs={dragon:9999,hielo:9999,eco:9999,alado:9999,fantasma:9999};P._slots0=P._slots0||P.slots.slice();P.srF=0;P.sr=null;P.fus=0;P.fus2=null;P.titanOn=0;
 if(o.sr){P.sr=o.sr;P.srX=o.srX===undefined?9999:o.srX;if(o.fus)P.fus=1;if(o.fus2)P.fus2=o.fus2;if(o.srF){if(o.srF===3)srSet(3);else{srSet(o.srF)}}if(o.miskills){P.slots=P._slots0.slice()}}
 P.titanOwn=true;P.titanM=o.titanM||0;if(o.titan){P.titanOn=o.titan;P.titanT=1e9}
 calcStats(P);P.hp=P.S.maxhp;P.mp=P.S.maxmp;P.dead=false;return P.S}
