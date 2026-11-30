"""Check maritime XP at all story gates and report native combat statistics."""
import json, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('THEBOUND_CHROME','/usr/bin/google-chrome'))
    page=browser.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(sys.argv[1])
    page.locator('#tNew').click()
    page.locator('#ccName').fill('Ventisca')
    page.locator('#ccGo').click()
    page.locator('#introOk').click()
    report=page.evaluate("""() => {
      const p=G.P,world=makeDawn();
      const check=(value,label)=>{if(!value)throw Error(label);};
      p.dawnHelm=dawnHelm('skiff',null);setMap(world,...dawnPx(DAWN_BUOY),'up');p.dawnHelm=null;
      const maps=[makeGrandLine(),makeSkypiea(),makeTidePort()];
      const results={route:[],profiles:[],enemies:[]};
      const mock=(id,lv,boss=true)=>({mid:id,lv,boss,map:world.id});
      p.lv=500;p.xp=0;p.xpBT=0;p.bossKills={};
      const xp=(m,first)=>{
       let reward=maritimeBonus(m,p,first);
       if(!reward&&p.lv<MAXLV) reward=Math.min(xpToNext(p.lv)*.09,mobStats(BOSSES[m.mid],m.lv,true).xp);
       p.xp+=reward;
       while(p.lv<MAXLV&&p.xp>=xpToNext(p.lv)){p.xp-=xpToNext(p.lv);p.lv++;}
       return reward;
      };
      for(const [start,end,ids] of MARITIME_STORY){
       check(p.lv>=start,'unlocked '+start);
       for(const id of ids){
        const d=BOSSES[id],before=p.lv,n=xp(mock(id,d.lv),true);
        check(p.lv-before<=4,'no large first victory jump '+id);
        results.route.push({name:d.n,start:before,end:p.lv,xp:n});
       }
       check(p.lv<end,'first clear alone did not unlock '+end);
       let rematches=0;
       while(p.lv<end){
        const id=ids[rematches%ids.length],d=BOSSES[id],before=p.lv;
        xp(mock(id,d.lv),false);
        check(p.lv-before<=4,'no large repeat jump '+id);
        rematches++;
        if(rematches>18)throw Error('too many rematches '+start);
       }
       check(rematches+ids.length>=12&&rematches+ids.length<=17,'12–17 total boss wins '+start);
       results.route.push({start,end,rematches});
      }
      check(p.lv===700,'route ends at 700');
      p.lv=598;
      const pearl=mock('baratie_pearl',590),krieg=mock('baratie_krieg',595);
      check(maritimeBonus(pearl,p,false)<maritimeBonus(krieg,p,false),'lower level boss pays less');
      const current=maritimeBonus(krieg,p,false)/xpToNext(p.lv);
      p.lv=601;
      check(maritimeBonus(krieg,p,false)/xpToNext(p.lv)<current,'old island pays less');
      const catalog=[...MARITIME_BOSSES].filter(([id])=>BOSSES[id]).map(([id,row])=>[id,BOSSES[id],row]);
      check(catalog.length>=55,'maritime boss catalog');
      for(const [id,d,row] of catalog){
       const st=mobStats(d,d.lv,true);
       results.enemies.push({id,name:d.n,where:d.where||'',lv:d.lv,hp:st.hp,atk:st.atk,def:st.def,baseXP:Math.round(st.xp*1.6),next:row.max||null});
      }
      results.common=[...new Set(world.camps.filter(c=>c.lv>=500).map(c=>c.mob)),...Object.keys(MOBS).filter(id=>MARITIME_MOBS.test(id))].filter((id,i,a)=>a.indexOf(id)===i);
      p.lv=500;p.xp=0;
      const a=spawnMob('dawn_alvida',500,p.x+32,p.y,0,null,true);
      killMob(a);check(p.lv>=502&&p.lv<=504,'real kill rewards gradual Alvida XP');
      const earned=p.xp;
      killMob(a);check(p.xp===earned,'no duplicate payout');
      const b=spawnMob('dawn_alvida',500,p.x+32,p.y,0,null,true),before=p.lv;
      killMob(b);check(p.lv>before&&p.lv-before<=4,'real Alvida rematch still pays XP');
      for(const cls of Object.keys(CLASSES)){
       const C=CLASSES[cls];
       for(const mode of ['equilibrado','fuerza','defensa','maldito']){
        const lv=690,app={...p.app,asc:1,evo:cls,tmForm:'coloso'};
        const profile={...p,cls,lv,app,equip:{},skills:{},trz:{lv:50},evo:EVO[cls]?cls:null,spec:SPECS[cls]?.[0]?.[0],
         titanOwn:cls!=='transmutador',titanM:100,titanOn:cls==='transmutador'?0:2,tmFire:cls==='transmutador',
         sr:null,srF:0,
         dawnCrewJoined:3,dawnCrewAshore:3,drumRuns:1,alabastaRuns:1,skyjRuns:1};
        profile.attr=Object.fromEntries(Object.keys(C.base).map(k=>[k,Math.floor(C.base[k]+C.grow[k]*(lv-1))]));
        profile.attr[mode==='fuerza'?'str':mode==='defensa'?'vit':C.main]+=mode==='equilibrado'?2*(lv-1):3*(lv-1);
        if(mode==='equilibrado')profile.attr.vit+=lv-1;
        const vals=i=>mode==='defensa'?(i.def||0)+(i.hpB||0)/10:(i.atk||0)+(i.def||0)+(i.hpB||0)/10;
        for(const slot of ['weapon','head','body','legs','feet']){
         const items=Object.values(ITEMS).filter(i=>i.slot===slot&&(i.lv||0)<=lv&&(!i.cls||i.cls===cls));
         const cursed=mode==='maldito'&&slot==='weapon'?items.filter(i=>i.curse):[];
         const item=(cursed.length?cursed:items.filter(i=>!i.leg&&!i.curse)).sort((a,b)=>vals(b)-vals(a))[0];
         if(item)profile.equip[slot]={id:item.id,up:10};
        }
        G.P=profile;
        calcStats(profile);
        G.P=p;
        const crewIds=[SHELLS_CAST_IDS.luffy,SHELLS_CAST_IDS.zoro];
        const crew=crewIds.map(id=>syrupCrewStats(profile,id,690));
        check(crew.every(a=>a.boost>0)&&dawnCrewMask(profile)===3,'crew '+cls);
        const tests=results.enemies.map(e=>{
         const red=dmgRedP(profile.S.def,e.lv);
         return [e.id,Math.round(100*maritimeHit(e.atk,e.lv,profile,false)*red/profile.S.maxhp),
          Math.round(100*maritimeHit(e.atk*1.65,e.lv,profile,true)*red/profile.S.maxhp)];
        });
        check(tests.every(([,basic,heavy])=>basic>=7&&heavy>=13&&heavy<=45),'damage window '+cls);
        results.profiles.push({cls,mode,atk:profile.S.atk,def:profile.S.def,hp:profile.S.maxhp,
         weapon:profile.equip.weapon?.id,cursed:!!ITEMS[profile.equip.weapon?.id]?.curse,tests});
       }
      }
      return results;
    }""")
    assert not errors,errors
    out=Path(sys.argv[2])
    out.mkdir(parents=True,exist_ok=True)
    (out/'maritime.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    print(f"PASS: {len(report['enemies'])} bosses, {len(report['profiles'])} profiles, the XP route to level 700, and no duplicate reward.")
