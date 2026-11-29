"""Dawn landing, battles, drops, save/load, crew bonus and wax techniques."""
import os
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

out=Path(sys.argv[2])
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get("THEBOUND_CHROME","/usr/bin/google-chrome"))
    page=browser.new_page(viewport={"width":1120,"height":740},has_touch=True)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("console",lambda m:errors.append(m.text) if m.type=="warning" and "hook " in m.text else None)
    page.goto(sys.argv[1])
    page.locator("#tNew").click()
    page.locator("#ccName").fill("Ventisca prueba")
    page.locator("#ccGo").click()
    page.locator("#introOk").click()
    page.evaluate("""() => {
      window.lgAssert=(condition,message)=>{if(!condition)throw Error(message)};
      const p=G.P;
      p.lv=LG_REQ;p.dawnCrewJoined=1;p.dfKey=1;
      calcStats(p);p.hp=p.S.maxhp;p.mp=p.S.maxmp;p.ifr=1e5;
      const m=G.maps.dawn||makeDawn();
      lgAssert(m.garden?.arcBuilt,'existing island gained a playable berth');
      const pt=m.garden.arcMoor;
      p.dawnHelm=dawnHelm('skiff',null);
      setMap(m,...pt,'up');
      p.dawnHelm=dawnHelm('skiff',null);[p.x,p.y]=pt;
      lgAssert(dawnSurface(m,...pt,22),'large ship has water clearance');
      lgAssert(lgDockAction()==='lg_land','fruit opens landing');
      lgChangeDeck('lg_land');
    }""")
    page.wait_for_function("!G.P.dawnHelm && G.P.lgBerth && !G.fading")
    page.wait_for_function("LG_ART.actors && LG_ART.wax && BAR_WEAPON_PX.w_lg_sword.pix.d.some(Boolean)")
    page.evaluate("""() => {
      const p=G.P,M=G.map;
      lgAssert(!blockedFor(M,p.x>>4,p.y>>4,p.L),'shore is walkable');
      lgAssert(LG_TOP===700&&LG_FOES.every(([k])=>BOSSES[k].lv>LG_TOP),'bosses exceed Garp');
      lgAssert(ITEMS.w_lg_axe.atk>ITEMS.w_lg_sword.atk&&ITEMS.w_lg_sword.atk>LG_CURRENT_ATK,'weapons beat previous attack maximum');
      lgAssert(canEquip('w_lg_sword'),'arc gate');
      window.lgRealGuide=G.ents.find(e=>e.id===LG_GUIDE);
      lgAssert(lgRealGuide,'actual dock NPC exists');
      window.crewBeforeLG=crewPowerInfo().bonus;
      lgBegin(lgRealGuide);
    }""")
    page.locator("#cineX").click()
    for step in range(6):
        page.evaluate("""() => {
          const r=LG_RUN.active;lgAssert(r?.at,'next objective');[G.P.x,G.P.y]=r.at;G.P.x+=50;
          G.P.ifr=1e5;updateCamera(0,true);
        }""")
        page.wait_for_function("LG_RUN.active?.boss")
        if step in (0,5):
            page.screenshot(path=str(out/f"jefe-{step}.png"))
        page.evaluate("""() => {
          const b=LG_RUN.active.boss,p=G.P;
          if(b.mid==='lg_galdino'){
            bossMove(b,'lg_wax3');
            lgAssert(G.fx.some(f=>f.type==='df683'&&f.id==='doru_campeon'),'boss casts wax');
          }
          for(const row of LG_LOOT[b.mid]) (p.lgPity||={})[row.id]=row.pity-1;
          hitMob(b,1e12,{});
        }""")
        if step in (1,5):
            page.locator("#cineX").click()
    page.evaluate("""() => {
      const p=G.P;
      lgAssert(p.lgRuns===1&&crewPowerInfo().bonus>crewBeforeLG,'first clear grants crew bonus');
      lgAssert(!canEquip('w_lg_sword')&&!canEquip('w_lg_axe'),'weapons equip at max level after the clear');
      lgAssert(countItem(LG_FRUIT.id)&&p.wardrobe.includes('c_lg_brogy_back'),'pity guarantees fruit and clothes');
      lgAssert(serializeP(p).lgRuns===1,'completion serializes');
      const before=crewPowerInfo().bonus;
      const run=LG_RUN.active={map:G.map,boss:null};
      lgComplete(run);cineEnd();
      lgAssert(p.lgRuns===2&&crewPowerInfo().bonus===before,'replay does not buff crew');
      p.slots=[null,null,null,null];
      useItem(p.inv.findIndex(x=>x.id===LG_FRUIT.id));
      window.lgTestTarget=spawnMob('lg_dorry',705,p.x+38,p.y,0,null,true);
      lgTestTarget.stun=100;lgTestTarget.hp=lgTestTarget.maxhp=1e9;
    }""")
    page.get_by_role("button",name="Comérmela",exact=False).click()
    assert page.evaluate("G.P.fruit==='doru'&&DFS.doru.every(id=>G.P.slots.includes(id))")
    for slot in range(4):
        page.evaluate("""slot=>{
          const p=G.P,id=p.slots[slot];
          closeModal();closePanel();closeDialog();G.paused=false;
          p.busy=0;p.cds[id]=0;p.mp=p.S.maxmp;p.acts=[];G.fx=[];
          const positions=[[1,0],[-1,0],[0,1],[0,-1]];
          const [dx,dy]=positions.find(([x,y])=>!blockedFor(G.map,(p.x+x*16)>>4,(p.y+y*16)>>4,p.L))||positions[0];
          lgTestTarget.x=p.x+dx*18;lgTestTarget.y=p.y+dy*18;lgTestTarget.L=p.L;lgTestTarget.stun=100;
          p.dir=dirFromVec(dx,dy);
          window.lgBeforeHP=lgTestTarget.hp;
          useSkill(slot);
          const pending=p.acts;p.acts=[];
          for(const a of pending)a.fn();
          lgAssert(lgTestTarget.hp<lgBeforeHP && G.fx.some(f=>f.type==='df683'&&f.id===id),'each wax technique deals damage and starts its world effect: '+id+' '+JSON.stringify({before:lgBeforeHP,hp:lgTestTarget.hp,effects:G.fx.map(f=>f.id),active:!G.paused,ready:df683Ready(p),near:nearestMob(p.x,p.y,170,m=>dfNewMob(m,G.map))?.mid,cd:p.cds[id],acts:pending.length}));
          if(id==='doru_muro')lgAssert(p.df683GuardHP===Math.round(p.S.maxhp*.15),'shield uses max HP');
        }""",slot)
        page.wait_for_timeout(180)
        page.screenshot(path=str(out/f"cera-{slot}.png"))
    assert not errors,errors
    print("PASS: Dawn dock, six fights, crew bonus, loot pity and all four wax skills")
