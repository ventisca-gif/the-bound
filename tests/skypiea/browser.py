"""Grand Line launch, White Sea docking, all regional bosses, loot and crew upgrade."""
import os
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

out=Path(sys.argv[2])
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('THEBOUND_CHROME','/usr/bin/google-chrome'))
    page=browser.new_page(viewport={'width':1100,'height':720})
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('console',lambda msg:errors.append(msg.text) if msg.type=='warning' and 'hook ' in msg.text else None)
    page.goto(sys.argv[1])
    page.locator('#tNew').click()
    page.locator('#ccName').fill('Ventisca')
    page.locator('#ccGo').click()
    page.locator('#introOk').click()
    page.wait_for_function("SKYJ_READY.every(key=>SKYJ_IMAGES[key])&&SKYJ_IMAGES.gate&&SKYJ_IMAGES.lightning&&SKYJ_IMAGES.trials&&SKYJ_IMAGES.amaruAction&&SKYJ_IMAGES.goroFx&&SKYJ_IMAGES.goroFruit")
    page.evaluate("""() => {
      window.check=(ok,msg)=>{if(!ok)throw Error(msg)};
      const M=makeGrandLine(),p=G.P,[x,y]=dawnPx(JAYA_MOOR);
      p.lv=679;p.dawnCrewJoined=1;p.syrupUsopp=1;p.baratieSanji=1;p.dawnCrewAshore=1;
      p.dawnHelm=dawnHelm('skiff',{x,y});setMap(M,x,y,'right');
      check(M.jaya&&M.drum&&M.alabasta&&dawnSurface(M,x,y,18),'complete Grand Line');
      check(skyjDockKey()==='skyj_lock','level gate');
      p.lv=690;calcStats(p);p.hp=p.S.maxhp;p.ifr=100000;
      check(skyjDockKey()==='jaya_land','Jaya dock');XACT.jaya_land[2]();
    }""")
    page.wait_for_function("skyjOnJaya()&&!G.fading")
    page.screenshot(path=str(out/'jaya.png'))
    page.evaluate("skyjStart(0,'jaya')")
    def scene(file):
        page.wait_for_function('CINE.on')
        page.evaluate('CINE.t=1.7')
        page.wait_for_timeout(240)
        page.locator('#cineC').screenshot(path=str(out/file))
        page.locator('#cineX').click()
        page.wait_for_function('!CINE.on')
    def spawn():
        page.evaluate("""() => {
          const r=SKYJ_RUN.active;
          closeModal();closePanel();[G.P.x,G.P.y]=r.at;G.P.y+=35;updateCamera(0,true);
        }""")
        page.wait_for_function('SKYJ_RUN.active?.boss')
    scene('mock-town.png')
    spawn()
    page.evaluate("hitMob(SKYJ_RUN.active.boss,1e12,{})")
    page.evaluate("""() => {
      check(G.P.skyjQuest===2,'Bellamy unlock');[G.P.x,G.P.y]=dawnPx(JAYA_PIER);
      XACT.jaya_sail[2]();
    }""")
    page.wait_for_function("G.P.dawnHelm&&!G.fading")
    page.evaluate("""() => {
      [G.P.x,G.P.y]=dawnPx(JAYA_STREAM);check(skyjDockKey()==='skyj_up','stream prompt');XACT.skyj_up[2]();
    }""")
    scene('subida.png')
    page.wait_for_function("G.map?.skypiea&&G.P.dawnHelm")
    page.evaluate("""() => {
      const M=G.map,p=G.P;[p.x,p.y]=dawnPx(SKYJ_GATE);updateCamera(0,true);
      check(dawnSurface(M,p.x,p.y,18)&&skyjDockKey()==='skyj_gate','heaven gate');
      check(serializeP(p).skyjStay?.h&&p.dawnHelm,'sky save keeps Merry');
    }""")
    page.screenshot(path=str(out/'puerta-mapa.png'))
    page.evaluate("XACT.skyj_gate[2]()")
    scene('puerta.png')
    page.evaluate("""() => {
      [G.P.x,G.P.y]=dawnPx(SKYJ_MOOR);check(skyjDockKey()==='skyj_land','sky dock');
      XACT.skyj_land[2]();
    }""")
    page.wait_for_function("skyjOnIsland()&&!G.fading")
    page.evaluate("""() => {
      const p=G.P,M=G.map;
      const seen=new Set(),q=[SKYJ_PIER];
      for(let i=0;i<q.length;i++){
        const [x,y]=q[i],j=tileAt(M,x,y);
        if(j<0||seen.has(j)||blockedFor(M,x,y,-1))continue;
        seen.add(j);q.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);
      }
      check(SKYJ_STAGES.slice(1).every(([,,,at])=>seen.has(M.I(...at))),'walk from dock to every arena');
      check(G.ents.some(e=>e.id==='skyj_conis'&&e.map===M.id),'native Conis');
      window.startBonus=crewPowerInfo(p).bonus;
      skyjStart(1,'trials');
    }""")
    scene('upper-yard.png')
    for stage in range(1,8):
        spawn()
        page.evaluate("""(stage) => {
          const r=SKYJ_RUN.active,m=r.boss,p=G.P,[key,,lv]=SKYJ_STAGES[stage];
          check(m.mid===skyjBoss(key)&&m.lv===lv,'correct fight '+stage);
          check(m.atlas.dawnPixels,'generated enemy art');
          const moves=stage>=6?[...m.def.moves.slice(1),m.def.moves[0]]:m.def.moves;
          for(const move of moves){
            G.fx=[];bossMove(m,move);
            const f=G.fx.find(x=>x.type==='tele'&&x.cb);
            check(f,'attack telegraph '+move);
            f.cb(f);
            for(const effect of G.fx)if(effect.type==='skyjLightning')effect.t=.12;
            check(G.fx.some(x=>x.type==='skyjLightning'&&Boolean(x.trials)===!SKYJ_ELECTRIC.has(move.slice(5))),'attack effect '+move);
          }
          if(stage===4)check(skyjStoryCrew(p,r)&2,'Zoro joins the Ohm fight');
          if(stage===6)check((skyjStoryCrew(p,r)&24)===24,'Usopp and Sanji at Maxim');
          if(stage===7){
            check(m.atlas.fw===116&&m.atlas.frames.cast===2,'large Amaru atlas and separate casting frame');
            const id='skyj_staff_'+p.cls;
            p.skyjPity={[id]:7,[SKYJ_GORO]:9};check(ITEMS[id]?.lv===690,'class staff');
            check(Object.keys(CLASSES).every(cls=>SKYJ_STAVES.has('skyj_staff_'+cls)),'all classes');
          }
          if(stage===6){
            const luffy={id:SHELLS_CAST_IDS.luffy,x:m.x,y:m.y},
              ally={id:SHELLS_CAST_IDS.zoro,x:m.x,y:m.y};
            const crew=G.map.glpCrew.crew;G.map.glpCrew.crew=[luffy,ally];
            try{
             skyjHitCrew('bolt',{x:m.x,y:m.y},60);
             check(!luffy.actionUntil&&ally.actionUntil>G.t,'only Luffy resists lightning');
             skyjHitCrew('staff',{x:m.x,y:m.y},60);
             check(luffy.actionUntil>G.t,'Luffy vulnerable to physical attacks');
            }finally{G.map.glpCrew.crew=crew;}
          }
        }""",stage)
        if stage in (1,5,6,7):
            page.screenshot(path=str(out/f'combate-{stage}.png'))
        page.evaluate("hitMob(SKYJ_RUN.active.boss,1e12,{})")
        if stage in (3,5,6):
            scene({3:'duelo-zoro.png',5:'shandora.png',6:'maxim.png'}[stage])
        if stage == 7:
            page.evaluate("""() => {
              check(SKYJ_RUN.active.finish&&!G.P.skyjRuns,'victory awaits player signal');
              [G.P.x,G.P.y]=dawnPx(SKYJ_FINALE_AT);updateCamera(0,true);
              check(interactTarget()?.o.xact==='skyj_gold_finish','accessible finisher prompt');
              XACT.skyj_gold_finish[2]();
            }""")
            scene('campana.png')
    page.evaluate("""() => {
      const p=G.P,id='skyj_staff_'+p.cls;
      check(p.skyjRuns===1&&drOwned(p,id),'clear and guaranteed staff');
      const bonus=crewPowerInfo(p).bonus;
      check(bonus>startBonus||bonus===CREW_POW.max,'first-clear bonus');
      p.skyjRuns=2;check(crewPowerInfo(p).bonus===bonus,'no repeated bonus');
      check(!fitCheck('c_skyj_').issues.some(i=>!i.base),'cosmetics fit all bodies');
      check(skyjOnIsland()&&!p.dawnHelm,'ordinary shore state');
      check(countItem(SKYJ_GORO)===1,'guaranteed fruit drop');
      dfEat(SKYJ_GORO);
    }""")
    page.locator('#modal').get_by_text('Comérmela',exact=False).click()
    page.evaluate("""() => {
      const p=G.P,id='skyj_staff_'+p.cls;
      check(p.fruit==='goro'&&DFS.goro.length===4&&DFS.goro.every(s=>p.skills[s]===dfRank()),'eat fruit and unlock four ranked skills');
      for(const s of DFS.goro){
       check(df683Power({S:{atk:200,skillP:15}},s,10)>df683Power({S:{atk:100,skillP:0}},s,1),'native attack/rank/skill scaling '+s);
       G.fx=[];df683Cast(s);
       check(G.fx.some(f=>f.type==='df683'&&f.id===s),'four cast effects '+s);
      }
      p.acts=[];
      const d=GORO_AMARU,beforeMana=p.mp,baseAtk=p.S.atk,maxhp=p.S.maxhp;
      p.mp=Math.max(beforeMana,50);
      check(goroAmaruActivate()&&goroAmaruActive(p),'Amaru activates with Goro Goro');
      check(!goroAmaruActivate()&&p.S.atk===baseAtk&&p.S.maxhp===maxhp,'no global stat inflation; cooldown');
      const strength=df683Power(p,DFS.goro[0]),px=p.x,py=p.y;
      const target=spawnMob(skyjBoss('satori'),682,px+24,py,0,null,true),hit=hitMob,pvp=pvpCircle;
      let recorded=0,rival=0;
      hitMob=(m,dmg)=>{if(m===target)recorded=dmg;return 0;};
      pvpCircle=(_x,_y,_r,dmg)=>{rival=dmg;};
      try{
       df683Circle(G.map,px,py,60,strength,{},GORO_AMARU.bonus);
       check(recorded===strength*1.12&&rival===strength,'fruit bonus is PvE-only');
      }finally{hitMob=hit;pvpCircle=pvp;target.remove=true;}
      p._goroUntil=G.t-.01;
      check(!goroAmaruActive(p),'Amaru expires');
      for(const [key] of SKYJ_STAGES){
       const loot=SKYJ_LOOT.get(skyjBoss(key)).filter(r=>ITEMS[r.id].cos);
       check(loot.length>=4&&loot.every(r=>r.pity===9),'individual cosmetic drops '+key);
      }
      const enel=heroLook('guerrero',normApp(p.app),{},{
       legs:'c_skyj_enel_legs',back:'c_skyj_enel_back',feet:'c_skyj_enel_feet'}, {});
      check(enel.bot.k==='enel_breeches'&&enel.back.k==='enel_drums'&&enel.feet.k==='enel_anklets','Enel wardrobe uses native pieces');
      const fit=fitCheck('c_skyj_');
      check(fit.stats.draws>1000&&!fit.issues.some(i=>!i.base),'all regional outfits fit all bodies');
      const aid=SHELLS_CAST_IDS.luffy;
      for(const cls of ['guerrero','mago','transmutador']){
       const C=CLASSES[cls],lv=690,base={...p,cls,lv,equip:{},skills:{},trz:{lv:0},app:{...p.app,asc:0}};
       base.attr=Object.fromEntries(Object.keys(C.base).map(k=>[k,Math.floor(C.base[k]+C.grow[k]*(lv-1))]));
       base.attr[C.main]+=3*(lv-1);
       for(const slot of ['weapon','head','body','legs','feet']){
        const val=i=>(i.atk||0)+(i.def||0)+(i.hpB||0)/10;
        const best=Object.values(ITEMS).filter(i=>i.slot===slot&&(i.lv||0)<=lv&&(!i.cls||i.cls===cls)&&!i.leg&&!i.curse).sort((a,b)=>val(b)-val(a))[0];
        if(best)base.equip[slot]={id:best.id,up:7};
       }
       const boosted={...base,app:{...base.app,asc:1,tmForm:'coloso'},trz:{lv:50},
        evo:EVO[cls]?cls:null,spec:SPECS[cls]?.[0]?.[0],sr:cls==='transmutador'?null:'dragon',
        srF:cls==='transmutador'?0:1,tmFire:cls==='transmutador'};
       calcStats(base);calcStats(boosted);
       check(boosted.S.atk>base.S.atk&&boosted.S.def>base.S.def,'real upgraded stats '+cls);
       const ally=syrupCrewStats(boosted,aid,690);
       check(ally.boost>=1&&ally.lv>0,'crew remains useful '+cls);
       for(const [key,,level,at,moves] of SKYJ_STAGES){
        const mid=skyjBoss(key),def=BOSSES[mid],m={...mobStats(def,level,true),mid,lv:level};
        const move=moves[0],weight=SKYJ_MOVES[move][2],damage=skyjStrikeDamage(m,move,weight,boosted);
        const percent=damage*dmgRedP(boosted.S.def,level)/boosted.S.maxhp;
        check(percent>.04&&percent<.68,'real upgraded impact '+key+' '+cls+' '+percent);
       }
      }
      p.equip.weapon={id};
      check(gearTiers(p).skyjStaff&&heroLook(p.cls,normApp(p.app),gearTiers(p),{}).weapon.k==='staff','native wielded staff');
      const [x,y]=dawnPx(SKYJ_STAGES[1][3]),m=spawnMob(skyjBoss('satori'),682,x,y,0,null,true);
      G.fx=[];hitMob(m,1,{});
      check(G.fx.some(f=>f.type==='skyjLightning'&&f.art===0),'equipped staff casts bolt');
      const bolts=G.fx.filter(f=>f.type==='skyjLightning').length;
      hitMob(m,1,{});check(G.fx.filter(f=>f.type==='skyjLightning').length===bolts,'staff cooldown');
      m.remove=true;[p.x,p.y]=dawnPx(SKYJ_PIER);XACT.skyj_sail[2]();
    }""")
    page.wait_for_function("G.P.dawnHelm&&!G.fading")
    page.evaluate("""() => {
      [G.P.x,G.P.y]=dawnPx(SKYJ_GATE);
      check(skyjDockKey()==='skyj_exit','return route');
      XACT.skyj_exit[2]();
    }""")
    page.wait_for_function("G.map?.grandLine&&!G.fading")
    assert not errors,errors
    print('PASS: Jaya, Merry ascent, Heaven’s Gate, seven Skypiea battles, Enel immunity and pity')
