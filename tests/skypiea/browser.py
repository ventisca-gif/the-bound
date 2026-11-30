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
    page.wait_for_function("SKYJ_READY.every(key=>SKYJ_IMAGES[key])&&SKYJ_IMAGES.gate&&SKYJ_IMAGES.lightning&&SKYJ_IMAGES.trials")
    page.evaluate("""() => {
      window.check=(ok,msg)=>{if(!ok)throw Error(msg)};
      const M=makeGrandLine(),p=G.P,[x,y]=dawnPx(JAYA_MOOR);
      p.lv=679;p.dawnCrewJoined=1;p.dawnCrewAshore=1;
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
          if(stage===7){
            const id='skyj_staff_'+p.cls;
            p.skyjPity={[id]:7};check(ITEMS[id]?.lv===690,'class staff');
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
        if stage in (5,6,7):
            scene({5:'shandora.png',6:'maxim.png',7:'campana.png'}[stage])
    page.evaluate("""() => {
      const p=G.P,id='skyj_staff_'+p.cls;
      check(p.skyjRuns===1&&drOwned(p,id),'clear and guaranteed staff');
      const bonus=crewPowerInfo(p).bonus;
      check(bonus>startBonus||bonus===CREW_POW.max,'first-clear bonus');
      p.skyjRuns=2;check(crewPowerInfo(p).bonus===bonus,'no repeated bonus');
      check(!fitCheck('c_skyj_').issues.some(i=>!i.base),'cosmetics fit all bodies');
      check(skyjOnIsland()&&!p.dawnHelm,'ordinary shore state');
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
