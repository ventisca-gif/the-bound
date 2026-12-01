// 6.85: cosmetic battle marks over existing torn garments, and a shared emergency adrenaline passive.
SAVEKEYS.push('battleClean685','adrenalCd685','battleRoll686','marks685');
const BATTLE685={scratch:.75,bruise:.5,blood:.25,severe:.1,cleanCost:100,critical:.15,chance:.3,cooldown:30,duration:5};
SK.adrenalina685={id:'adrenalina685',n:L2('Adrenalina','Adrenaline'),icon:['heart','#ffbd65'],type:'system',cls:'system',req:1,max:1};
// 7.10: las marcas se guardan (P.marks685, 0..4). Solo empeoran con golpes nuevos; no se van al recuperar vida, con
// pociones ni al morir. Solo Iris las limpia (battleClean685). El nivel por vida decide hasta dónde pueden empeorar.
function battleHpLevel685(P){const max=P?.S?.maxhp||P?.maxhp;if(!P||!(max>0)||!Number.isFinite(P.hp))return 0;const f=P.hp/max;return f<BATTLE685.severe?4:f<BATTLE685.blood?3:f<BATTLE685.bruise?2:f<BATTLE685.scratch?1:0;}
function battleLevel685(P=G.P){if(!P||P.battleClean685)return 0;return clamp(P.marks685|0,0,4);}
function battleSync685(){
 const P=G.P;if(!P?.S)return;
 if(P.battleClean685&&Number.isFinite(P._battleHp685)&&P.hp<P._battleHp685)P.battleClean685=false;
 if(P.hp>=P.S.maxhp*.75) P.battleRoll686=null;
 else if(!P.dead&&!P.downed&&P.hp<P._battleHp685&&!P.battleClean685&&P.battleRoll686!==true) P.battleRoll686=Math.random()<.60;
 P._battleHp685=P.hp;
 if(P.dead||P.downed)return;
 if(!P.battleClean685&&P.battleRoll686!==false){const lv=battleHpLevel685(P);if(lv>(P.marks685|0))P.marks685=lv;}
 const level=battleLevel685(P),f=P.hp/P.S.maxhp,cur=P.tear|0;let tear=cur;
 // Preserve the existing 50/25/32/60-percent torn-garment hysteresis.
 if(f<.25)tear=2;else if(f<.5)tear=cur===2&&f<.32?2:1;else if(f>=.6)tear=0;
 const changed=P.battleLevel685!==level||cur!==tear;P.battleLevel685=level;
 if(cur!==tear){P.tear=tear;P.atlas=playerAtlas(P);uiDirty.hud=true;}
 if(changed)netPresence(true);
}
function battleClean685(P=G.P){if(!P)return;P.battleClean685=true;P.marks685=0;P._battleHp685=P.hp;P.battleLevel685=0;uiDirty.hud=true;netPresence(true);markDirty(true);}
function adrenaline685(P=G.P,roll=Math.random){
 if(!P?.S||P!==G.P||P.dead||P.downed||P.spect||P.ghost||DUEL||!(P.hp>0)||P.hp>P.S.maxhp*BATTLE685.critical||(P.adrenalCd685||0)>0)return false;
 if(roll()>=BATTLE685.chance)return false;
 P.adrenalCd685=BATTLE685.cooldown;P.adrenalUntil685=G.t+BATTLE685.duration;addBuff(P,'adrenalina685',{spdP:20,atkP:15},BATTLE685.duration);uiDirty.hud=true;
 addFx({type:'ring',x:P.x,y:P.y,r:24,dur:.6,col:'#ffc36b'});burst(P.x,P.y-14,10,{sp:55,up:22,g:15,life:.5,c:['#d97c44','#ffd394','#fff2cc']});
 nfxPush({k:'f',o:{type:'ring',x:P.x,y:P.y,r:24,dur:.6,col:'#ffc36b'}});
 banner('⚡ '+L2('¡Adrenalina!','Adrenaline!'),L2('+20 % velocidad y +15 % ataque · 5 s · recarga 30 s','+20% speed and +15% attack · 5 s · 30 s cooldown'));sfx('buff');netPresence(true);markDirty(true);return true;
}
hookAround('hurtPlayer',(next,...args)=>{const P=G.P,hp=P?.hp;const r=next(...args);if(P&&G.P===P&&Number.isFinite(hp)&&P.hp<hp&&!P.spect&&!P.ghost&&!DUEL){P.battleClean685=false;battleSync685();adrenaline685(P);}return r;});
hookBefore('initPlayerRuntime',P=>{if(!P)return;P.battleClean685=P.battleClean685===true;P.battleRoll686=typeof P.battleRoll686==='boolean'?P.battleRoll686:null;P.adrenalCd685=Number.isFinite(P.adrenalCd685)?clamp(P.adrenalCd685,0,30):0;P._battleHp685=P.hp;P.adrenalUntil685=0;P.marks685=Number.isInteger(P.marks685)?clamp(P.marks685,0,4):0;});
hookAfter('playerDie',()=>{if(G.P?.buffs)removeBuff(G.P,'adrenalina685');});
function battleTick685(dt){const P=G.P;if(!P||G.paused)return;const b=P.buffs?.find(b=>b.id==='adrenalina685');if(b){b.t=Math.min(b.t,Math.max(0,(P.adrenalUntil685||0)-G.t));if(b.t<=0){removeBuff(P,'adrenalina685');uiDirty.hud=true;netPresence(true);}}const cd=P.adrenalCd685||0;if(cd>0){P.adrenalCd685=Math.max(0,cd-Math.max(0,dt||0));if(Math.ceil(cd)!==Math.ceil(P.adrenalCd685))markDirty();}}
V33_TICKS.push(battleTick685);
hookAfter('injCure',()=>battleClean685());
hookAround('clinicQuote',(next,P)=>{const q=next(P),level=battleLevel685(P),tear=P.tear|0;if(!level)return q;const n=L2('Limpieza de rasguños, moretones y labio (estético)','Clean scratches, bruises and lip (cosmetic)');return {...q,injuries:[...q.injuries,{id:'battle685',n,cure:BATTLE685.cleanCost}],cost:q.cost+BATTLE685.cleanCost,token:JSON.stringify([q.token,level,tear,!!P.battleClean685])};});
hookAfter('extraPresence',(_,o)=>{o.bm685=battleLevel685(G.P);o.ad685=G.P?.buffs?.some(b=>b.id==='adrenalina685'&&b.t>0)?1:0;});
hookAfter('extraRecv',(_,r,pr)=>{r.battleLevel685=Number.isInteger(pr.bm685)&&pr.bm685>=0&&pr.bm685<=4?pr.bm685:0;r.ad685=pr.ad685===1;});
GSIS.unshift(['battle685','🩹 '+L2('Marcas de combate y adrenalina','Battle marks and adrenaline'),()=>[
 L2('Cada golpe que te deja por debajo del 75 % de vida tiene un 60 % de probabilidad de dejar marcas si aún no hay. Se conserva la ropa rasgada existente. Por debajo del 75 % de vida aparecen rasguños; del 50 %, moretones morados; del 25 %, una pequeña marca de sangre en el labio; del 10 %, marcas más visibles. Las marcas se quedan aunque recuperes vida, uses pociones o mueras; solo Iris, en Albor, las quita. Estas marcas solo cambian el aspecto.','Hits leaving you below 75% HP have a 60% chance to leave marks if none are present. Existing torn garments are preserved. Below 75% HP scratches appear; below 50%, purple bruises; below 25%, a small blood mark on the lip; below 10%, stronger marks. They stay even if you heal, drink potions or die; only Iris in Albor removes them. These marks are cosmetic only.'),
 L2('Iris en Albor limpia incluso marcas leves por 100 de oro, junto a su tratamiento habitual de lesiones y enfermedades. Las marcas no vuelven hasta recibir daño de nuevo. La ropa rasgada sigue recuperándose con la vida, como siempre.','Iris in Albor cleans even light marks for 100 gold, alongside her usual injury and illness treatment. Marks stay clear until damage is taken again. Torn clothes still recover with HP, as before.'),
 L2('Adrenalina: al sobrevivir a un golpe con 15 % de vida o menos, 30 % de probabilidad de ganar +20 % de velocidad y +15 % de ataque durante 5 s. Recarga de 30 s desde la activación. No resucita ni se activa con golpes esquivados o totalmente absorbidos.','Adrenaline: survive a hit at 15% HP or less for a 30% chance of +20% speed and +15% attack for 5 seconds. A 30-second cooldown starts on activation. It does not resurrect or trigger on dodged or fully absorbed hits.')
],()=>null]);
