// 6.82: individual limbs, migration and shared online/LAN state.
const INJ_PARTS=['ll','rl','la','ra'];
const INJ_LABEL={ll:L2('Pierna izquierda','Left leg'),rl:L2('Pierna derecha','Right leg'),la:L2('Brazo izquierdo','Left arm'),ra:L2('Brazo derecho','Right arm')};
function injNormalize(raw,day=calDay()){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
 const parts={},now=Math.max(0,Math.floor(day)),date=v=>Number.isFinite(v)?Math.min(now,Math.max(0,Math.floor(v))):now;
 let bruise=null;
 if(raw.v===2){
  if(raw.parts&&typeof raw.parts==='object')for(const id of INJ_PARTS){const a=Object.prototype.hasOwnProperty.call(raw.parts,id)&&raw.parts[id];if(a&&(a.k==='rota'||a.k==='cojera'&&id.endsWith('l'))){const d=date(a.d);if(now-d<INJ[a.k].days)parts[id]={k:a.k,d};}}
  if(raw.bruise&&typeof raw.bruise==='object'){const d=date(raw.bruise.d);if(now-d<INJ.contusion.days)bruise={d};}
 }else if(Object.prototype.hasOwnProperty.call(INJ,raw.k)){
  const d=date(raw.d);if(now-d<INJ[raw.k].days){if(raw.k==='contusion')bruise={d};else parts.rl={k:raw.k,d};}
 }
 const list=Object.values(parts);if(!list.length&&!bruise)return null;
 const worst=list.reduce((a,b)=>INJ[b.k].sev>INJ[a.k].sev?b:a,list[0]||{k:'contusion',d:bruise.d});
 return {v:2,k:worst.k,d:Math.min(...list.map(x=>x.d),bruise?bruise.d:now),parts,bruise};
}
function injRecords(P=G.P){const s=injNormalize(P&&P.inj);if(!s)return [];const a=INJ_PARTS.filter(id=>s.parts[id]).map(id=>({id,k:s.parts[id].k,d:s.parts[id].d,n:INJ_LABEL[id]+' · '+INJ[s.parts[id].k].n,cure:INJ[s.parts[id].k].cure}));if(s.bruise)a.push({id:'bruise',k:'contusion',d:s.bruise.d,n:INJ.contusion.n,cure:INJ.contusion.cure});return a;}
function injEffects(P){const s=injNormalize(P.inj);if(!s)return {};const legs=['ll','rl'].filter(k=>s.parts[k]),brokenLegs=legs.filter(k=>s.parts[k].k==='rota').length,arms=['la','ra'].filter(k=>s.parts[k]).length;
 return {spd:brokenLegs===2?.4:legs.length?.7:1,atk:arms===2?.75:arms===1||brokenLegs===2?.9:1,def:s.bruise?.9:1};}
function injApply(part,kind,day=calDay()){
 const P=G.P;if(!P||!Object.prototype.hasOwnProperty.call(INJ,kind))return false;
 const s=injNormalize(P.inj)||{v:2,parts:{},bruise:null};
 if(kind==='contusion'){if(s.bruise)return false;s.bruise={d:day};}
 else {if(!INJ_PARTS.includes(part)||kind==='cojera'&&!part.endsWith('l'))return false;const old=s.parts[part];if(old&&INJ[old.k].sev>=INJ[kind].sev)return false;s.parts[part]={k:kind,d:day};}
 P.inj=injNormalize(s);calcStats(P);banner('🩹 '+(kind==='contusion'?INJ[kind].n:INJ_LABEL[part]+' · '+INJ[kind].n),L2('Iris en Albor puede curarte.','Iris in Albor can heal you.'));sfx('hurt');G.shake=Math.max(G.shake||0,6);netPresence(true);markDirty();return true;
}
function injExpire(){const P=G.P;if(!P||!P.inj)return;const before=JSON.stringify(P.inj),next=injNormalize(P.inj);if(JSON.stringify(next)===before)return;P.inj=next;calcStats(P);netPresence(true);markDirty();toast('🙂 '+L2('Una lesión se ha curado.','An injury has healed.'),'quest',4);}
function injWire(s){s=injNormalize(s);return s?[...INJ_PARTS.map(k=>s.parts[k]?s.parts[k].k==='rota'?2:1:0),s.bruise?1:0]:null;}
function injReadWire(a){if(!Array.isArray(a)||a.length!==5||!a.every(v=>Number.isInteger(v)&&v>=0&&v<=2)||a[4]>1||a[2]===1||a[3]===1)return null;const s={v:2,parts:{},bruise:a[4]?{d:calDay()}:null};INJ_PARTS.forEach((id,i)=>{if(a[i])s.parts[id]={k:a[i]===2?'rota':'cojera',d:calDay()};});return injNormalize(s);}
hookBefore('initPlayerRuntime',P=>{if(P)P.inj=injNormalize(P.inj,Number.isFinite(P.cal?.d)?P.cal.d:calDay());});
hookAfter('extraPresence',(_,o)=>{o.inj2=injWire(G.P&&G.P.inj);o.inj=o.inj2?(G.P.inj?.k||'rota'):null;});
hookAfter('extraRecv',(_,r,pr)=>{r.injState=Object.prototype.hasOwnProperty.call(pr,'inj2')?injReadWire(pr.inj2):injNormalize({k:pr.inj,d:calDay()});});
function clinicQuote(P){const ills=Object.keys(P.ills||{}).filter(k=>Object.prototype.hasOwnProperty.call(ILL,k)),injuries=injRecords(P);return {ills,injuries,cost:ills.reduce((n,k)=>n+ILL[k].cure,0)+injuries.reduce((n,a)=>n+a.cure,0),token:JSON.stringify([ills.map(k=>[k,P.ills[k]]),injNormalize(P.inj)])};}
GSIS.unshift(['lesiones682','🩹 '+L2('Fracturas por extremidad','Limb fractures'),()=>[
 L2('Los golpes que recibes de enemigos o jugadores con PvP activado pueden lesionarte si te superan en 15 niveles o quitan al menos el 25 % de tu vida máxima. No se lesionan golpes esquivados o absorbidos por completo.','Hits from enemies or players with PvP enabled can injure you when they are 15 levels higher or remove at least 25% of your maximum HP. Dodged or fully absorbed hits do not injure you.'),
 L2('La fractura requiere 25 niveles de diferencia o un golpe de al menos 35 % de vida, y tiene un 4 % de probabilidad. Puede afectar a cada brazo o pierna; las lesiones iguales no renuevan su duración.','A fracture needs a 25-level gap or a hit removing at least 35% of HP, with a 4% chance. Each arm or leg can be affected; equal injuries do not renew their duration.'),
 INJ.rota.what,
 L2('Iris está en Albor, junto a la plaza. Una fractura cuesta 3.000 de oro por extremidad; un esguince, 1.200; una contusión, 600. Su consulta muestra el total junto con las enfermedades. Las fracturas también se curan solas en 4 días de juego, los esguinces en 2 y las contusiones en 1.','Iris is in Albor by the square. Each fractured limb costs 3,000 gold; a sprain 1,200; a bruise 600. Her clinic shows the total including illnesses. Fractures also heal in 4 game days, sprains in 2 and bruises in 1.'),
 L2('Las lesiones se guardan y se ven tanto online como por WiFi local. Una pierna lesionada cojea; con las dos fracturadas te arrastras. Los brazos fracturados llevan cabestrillo.','Injuries are saved and visible both online and over local WiFi. One injured leg limps; both fractured legs drag. Fractured arms use a sling.')
],()=>null]);
