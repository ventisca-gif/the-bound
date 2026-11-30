"""Post-arc missions, adaptive encounters, tides and the two-client multiplayer presence protocol."""
from pathlib import Path
import os, sys
from playwright.sync_api import sync_playwright

dest=Path(sys.argv[2]);dest.mkdir(parents=True,exist_ok=True)
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path=os.getenv('THEBOUND_CHROME','/usr/bin/google-chrome'),
        args=['--disable-features=WebRtcHideLocalIpsWithMdns','--allow-loopback-in-peer-connection','--force-webrtc-ip-handling-policy=default_public_and_private_interfaces'])
    errors=[]
    def player(name):
        page=browser.new_page(viewport={'width':1100,'height':720})
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text) if m.type=='warning' and 'hook ' in m.text else None)
        page.goto(sys.argv[1])
        page.locator('#tNew').click();page.locator('#ccName').fill(name);page.locator('#ccGo').click();page.locator('#introOk').click()
        page.evaluate("""() => {
          window.ok=(a,b)=>{if(!a)throw Error(b)};
          window.here=at=>{[G.P.x,G.P.y]=dawnPx(at);updateCamera(0,true);};
          window.talk=(id,txt,aboard=true)=>{
           const opts=[];for(const fn of DLG_HOOKS)fn({id,aboard,def:NPCS[id]},opts);
           const opt=opts.find(o=>o.label===txt);
           ok(opt,'dialog '+txt);opt.fn();
          };
          Object.assign(G.P,{lv:690,skyjRuns:1,alabastaRuns:1,skyjQuest:3,
           dawnCrewJoined:1,syrupUsopp:1,baratieSanji:1,alabastaRobin:true,dawnCrewAshore:8|64,ifr:1e6});
          calcStats(G.P);G.P.hp=G.P.S.maxhp;
        }""")
        return page
    a=player('Ventisca')
    a.evaluate("""() => {
      const p=G.P;
      const M=makeGrandLine();p.dawnHelm=dawnHelm('skiff',null);setMap(M,...dawnPx([600,320]),'right');
      dawnTalkAboard();
    }""")
    a.locator('#modal').get_by_role('button',name='Usopp · Tirador',exact=True).click()
    a.locator('#dopts').get_by_text('El dial perdido',exact=True).click()
    a.evaluate("""() => {
      const p=G.P,M=makeSkypiea();
      ok(p.expDial===1,'Merry quest starts');
      talk(AL_ROBIN,'La inscripción de Shandora');
      p.dawnHelm=null;p.dawnBoat={skypiea:true};setMap(M,...dawnPx(EXP_ORB_CLUE),'right');
      ok(expRegionalAction()==='exp_clue','clue marker');XACT.exp_clue[2]();
      here(EXP_SITE.dial.at);ok(expRegionalAction()==='exp_dial','dial challenge prompt');
      XACT.exp_dial[2]();ok(EXP.run.key==='dial','Satori challenge');
      bossMove(EXP.run.boss,'exp_dial');
    }""")
    a.screenshot(path=str(dest/'satori.png'))
    a.evaluate("""() => {
      const p=G.P;hitMob(EXP.run.boss,1e12);
      ok(p.expDial===3&&p.wardrobe.includes('c_exp_dial'),'dial victory');
      talk(SYRUP_USOPP,'El dial perdido');ok(p.expDial===4&&p.expSupport==='dial','Usopp reward');
      const x=p.x,y=p.y;
      const run={map:{glpCrew:{crew:[{id:SYRUP_USOPP,x,y,anim:'idle'}]}},nextSupport:0};
      ok(expIntercept(run,{x,y})&&!expIntercept(run,{x,y}),'one interception per cooldown');
      here(EXP_RUNE);XACT.exp_inscription[2]();
      talk(AL_ROBIN,'La inscripción de Shandora');
      ok(p.expRobin===3&&p.expSupport==='robin','Robin reward');
      here(EXP_REBUILD);expChooseBell('plaza');expChooseBell('merry');
      ok(p.expBell==='plaza','bell decision does not overwrite');
    }""")
    a.screenshot(path=str(dest/'campana.png'))
    a.evaluate("""() => {
      const p=G.P,M=makeGrandLine();
      p.dawnBoat={alabasta:true};setMap(M,...dawnPx(EXP_SITE.sand.at),'right');
      ok(expStart('sand'),'sand rematch');const r=EXP.run;
      bossMove(r.boss,'exp_sand');
      p.x=r.sand.x-54;p.y=r.sand.y;
      ok(moveEnt(M,p,10,0)===false,'sand closes a walking route');
    }""")
    a.screenshot(path=str(dest/'arena.png'))
    a.evaluate("""() => {
      const p=G.P;hitMob(EXP.run.boss,1e12);ok(p.wardrobe.includes('c_exp_sand'),'sand cosmetic');
      p.dawnBoat={jaya:true};here(EXP_SITE.rival.at);ok(expStart('rival'),'rival');
      const r=EXP.run;
      p.x=r.boss.x+100;
      for(let i=0;i<4;i++)hitMob(r.boss,1,{});
      bossMove(r.boss,'exp_rival');ok(G.fx.some(f=>f.type==='tele'&&f.shape==='line'),'rival reads ranged use');
      r.near=0;p.srF=1;
      for(let i=0;i<3;i++)hitMob(r.boss,1,{});
      bossMove(r.boss,'exp_rival');ok(r.guardUntil>G.t,'rival reads form');
    }""")
    a.screenshot(path=str(dest/'rival.png'))
    a.evaluate("""() => {
      const p=G.P;hitMob(EXP.run.boss,1e12);p.srF=0;
      here(EXP_TIDE_SEA);p.dawnHelm=dawnHelm('skiff',null);
      ok(expTideAction()==='exp_tide_enter','approach port from Grand Line');XACT.exp_tide_enter[2]();
    }""")
    a.wait_for_function('G.map?.tidePort&&!G.fading')
    a.evaluate("""() => {
      closeModal();closePanel();closeDialog();
      ok(expTideAction()==='exp_tide_land','land original island');XACT.exp_tide_land[2]();
      const M=G.map;ok(!M.expTide&&!blockedFor(M,50,46,-1),'low tide road');
      here(EXP_SITE.tide.at);
      ok(expStart('tide'),'tide guardian');EXP.run.boss.hp=EXP.run.boss.maxhp*.5;
    }""")
    a.wait_for_function('G.map.expTide')
    a.screenshot(path=str(dest/'puerto-marea-alta.png'))
    a.evaluate("""() => {
      const M=G.map,p=G.P;
      ok(blockedFor(M,50,46,-1)&&dawnSurface(M,...dawnPx([50,46]),18),'high tide makes the street navigable for boats');
      hitMob(EXP.run.boss,1e12);
      here(EXP_TIDE_WEST);XACT.exp_tide_west[2]();ok(p.dawnHelm,'can board the skiff');
      here(EXP_TIDE_WATER_E);XACT.exp_tide_ladder[2]();
      ok(!p.dawnHelm&&p.x>>4===69,'roof exit');
    }""")
    a.evaluate("XACT.exp_roof_store[2]()")
    a.wait_for_function("G.map.id===EXP_ROOF_STORE&&!G.fading")
    a.screenshot(path=str(dest/'almacen.png'))
    a.evaluate("XACT.exp_roof_return[2]()")
    a.wait_for_function("G.map?.tidePort&&!G.fading")
    b=player('Compañero')
    for page in [a,b]:
        page.evaluate("""() => {
          const p=G.P;p.dawnHelm=null;p.dawnBoat={skypiea:true};
          setMap(makeSkypiea(),...dawnPx(EXP_SITE.maxim.at),'right');
        }""")
    group=a.evaluate('NET.myId')
    for page in [a,b]:
        page.evaluate("""(group) => {
          PARTY.id=group;
          NET.room={presence:o=>{window.expPresence=JSON.stringify(o);return Promise.resolve();}};
          netPresence(true);
        }""",group)
    def relay(source,target):
        target.evaluate("""(json) => {
          const packet=JSON.parse(json);
          upsertRemote({peer:'test:'+packet.id,presence:packet});
          updateRemotes(1);
        }""",source.evaluate('window.expPresence'))
    relay(a,b);relay(b,a)
    a.evaluate("""() => ok(expMaximStart(),'host starts co-op Maxim')""")
    relay(a,b)
    b.evaluate("""() => {
      ok(EXP.peer?.until>G.t,'invitation received over presence');
      ok(expMaximStart(),'guest joins the same round');
      here(EXP_CONDUCTORS[0]);netPresence(true);
    }""")
    relay(b,a)
    b.evaluate('XACT.exp_conductor0[2]()')
    relay(b,a)
    a.wait_for_function('EXP.run.conductors[0]>G.t')
    a.evaluate("""() => {
      G.fx=[];bossMove(EXP.run.boss,'exp_maxim');
      ok(G.fx.filter(f=>f.type==='tele'&&f.shape==='line').length===2&&!G.fx.some(f=>f.type==='tele'&&f.shape==='circle'),'guest conductor blocks host Raigo while lanes remain');
    }""")
    a.screenshot(path=str(dest/'maxim-cooperativo.png'))
    assert not errors,errors
    print('PASS: Merry missions, support choice, restored island, adaptive rival, sand lanes, tidal port and two-client Maxim presence protocol')
