// Maritime boss experience supports rematches between the existing island gates.
const MARITIME_STORY=[
 [500,550,['dawn_alvida']],
 [550,567,['shells_morgan']],
 [567,572,['orange_cabaji','orange_buggy']],
 [572,590,['syrup_sham','syrup_buchi','syrup_jango','syrup_kuro']],
 [590,601,['baratie_pearl','baratie_gin','baratie_krieg']],
 [601,610,CON_WINS],
 [610,620,['logue_smuggler','logue_guard','logue_captain','logue_arc_smoker']],
 [620,650,GL_PORT_FOES.map(([id])=>id)],
 [650,670,DR_FOES.map(([id])=>id)],
 [670,680,AL_FIGHTS.filter(([id])=>id!=='croc').map(([id])=>AL_ENEMY(id))],
 [680,700,SKYJ_STAGES.map(([id])=>skyjBoss(id))]
];
const MARITIME_BOSSES=new Map();
for(const [min,max,ids] of MARITIME_STORY){
 const strongest=Math.max(...ids.map(id=>BOSSES[id].lv));
 for(const id of ids)MARITIME_BOSSES.set(id,{max,strongest,rate:Math.min(4,(max-min)/15)});
}
for(const id of Object.keys(BOSSES)){
 if(MARITIME_BOSSES.has(id))continue;
 if(/^(dawn_|alvida_sube$|nezumi_boss$|jy_buscado$|inf_|shimo_|mhq_|lg_|exp_boss_|alabasta_boss_)/.test(id))
  MARITIME_BOSSES.set(id,{optional:true});
}
const MARITIME_MOBS=/^(dawn_|logue_|inf_|mhq_|orange_|syrup_|baratie_|con_|lg_|shimo_)/;
function maritimeMap(m,p){
 return m.map===p.map&&(G.map===G.maps[m.map]||G.map?.id===m.map);
}
function maritimeBonus(m,p,first){
 if(p.lv>=MAXLV||!maritimeMap(m,p)||m.summoned||m.ghost)return 0;
 if(!m.boss){
  if(!MARITIME_MOBS.test(m.mid)||m.lv<500||p.lv>m.lv+50)return 0;
  return Math.round(xpToNext(p.lv)*(m.mid==='dawn_pirata'&&p.lv<550?.48:.15));
 }
 const row=MARITIME_BOSSES.get(m.mid);
 if(!row)return 0;
 if(p.lv>Math.max(m.lv+36,row.max||0))return 0;
 const span=row.optional&&MARITIME_STORY.find(([min,max])=>m.lv>=min&&m.lv<max);
 const end=span?span[1]:row.max;
 const baseRate=span?Math.min(4,(span[1]-span[0])/15):row.rate??.55;
 const strongest=span?Math.max(...span[2].map(id=>BOSSES[id].lv)):row.strongest||m.lv;
 const rank=clamp(1-(strongest-m.lv)*.012,.88,1);
 const rate=p.lv>=end?Math.min(.25,baseRate*.35)*rank:Math.min(4,baseRate*rank*(first?1.05:1));
 return Math.round(xpToNext(p.lv)*rate);
}
hookAround('killMob',(next,m)=>{
 const p=G.P,first=!p?.bossKills?.[m.mid];
 if(!p)return next(m);
 if((m.dying||m.remove)&&(MARITIME_BOSSES.has(m.mid)||MARITIME_MOBS.test(m.mid)))return;
 // The normal kill (loot, quest counters, scripted finishes) must commit before awarding catch-up XP.
 const startLv=p.lv,startXp=p.xp,amount=maritimeBonus(m,p,first);
 const result=next(m);
 if(amount&&!m._maritimePaid&&m.dying&&G.P===p&&p.lv<MAXLV){
  m._maritimePaid=true;
  let earned=p.xp-startXp;
  for(let lv=startLv;lv<p.lv;lv++)earned+=xpToNext(lv);
  const shortfall=amount-earned;
  if(shortfall>0)gainXp(Math.round(shortfall/((p.xpBT>0?1.5:1)*xpEventMul())));
 }
 return result;
});
for(const id of MARITIME_BOSSES.keys())if(!DAWN_RETO[id])DAWN_RETO[id]=1;
function maritimeHit(base,lv,p,heavy){
 const defense=dmgRedP(p.S.def,lv),native=base*defense/p.S.maxhp;
 // Compress extreme builds without erasing the benefit of defence.
 const min=heavy?.135:.075,max=heavy?.48:.31;
 const share=clamp(native,min,max/1.1);
 return share*p.S.maxhp/defense;
}
hookAround('hurtPlayer',(next,base,src)=>{
 const p=G.P,b=src?.dawnReto||src?.orangeBoss||DAWN_RETO_SRC;
 const id=b?.mid||src?.mid;
 if(!p?.S?.maxhp||!MARITIME_BOSSES.has(id)||src?.pvp||base<=0)return next(base,src);
 const lv=b?.lv||src?.lv||BOSSES[id].lv;
 const multiplier=b?.boss?DAWN_RETO[b.mid]||1:1;
 const heavy=src?.maritimeHeavy??(!b?.atk||base>=b.atk*1.20);
 return next(maritimeHit(base*multiplier,lv,p,heavy)/multiplier,{...src,lv});
});
const maritimeCrewFloor=(m,floor)=>MARITIME_BOSSES.has(m.mid)?Math.max(floor,.34):floor;
GSIS.unshift(['maritime703',L2('Progresión de Dawn y Grand Line','Dawn and Grand Line progression'),()=>[
 L2('Dawn: Alvida 500 → Morgan 550 → Orange Town 567 → Villa Syrup 572 → Baratie 590 → Arlong Park 601 → Loguetown 610.',
 'Dawn: Alvida 500 → Morgan 550 → Orange Town 567 → Syrup Village 572 → Baratie 590 → Arlong Park 601 → Loguetown 610.'),
 L2('Grand Line: Campanas 620 → Drum 650 → Alabasta 670 → Jaya y Skypiea 680. Repite los jefes de Skypiea para alcanzar el nivel 700.',
 'Grand Line: Bellhaven 620 → Drum 650 → Alabasta 670 → Jaya and Skypiea 680. Replay Skypiea bosses to reach level 700.'),
 L2('Little Garden se mantiene como reto de nivel 700. Combina unas 12 a 17 victorias contra jefes por tramo, contando la historia y las revanchas. Cuando alcances el nivel de la siguiente isla, las revanchas anteriores dan menos experiencia.',
 'Little Garden remains a level 700 challenge. Aim for about 12 to 17 boss victories per stretch, including story battles and rematches. Older rematches give less experience after you reach the next island’s level.')
],()=>({m:'dawn',loc:DAWN_BUOY,t:L2('Mar de Dawn','Dawn Sea')})]);
