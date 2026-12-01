"""Exercise 7.06 interactions, persistent saves, and Maxim party messages."""
import shutil
import sys

from playwright.sync_api import sync_playwright

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=shutil.which("google-chrome") or shutil.which("chromium"))
    page = browser.new_page(viewport={"width": 960, "height": 480})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(sys.argv[1])
    page.locator("#tNew").click()
    page.locator('[data-c="transmutador"]').click()
    page.locator("#ccName").fill("Ventisca")
    page.locator("#ccGo").click()
    if page.locator("#introOk").is_visible():
        page.locator("#introOk").click()
    page.wait_for_function("G.P?.cls === 'transmutador' && G.world?.doors")
    page.evaluate("""() => {
      const check = (ok, label) => { if (!ok) throw Error(label); };
      const p = G.P;
      p.quests.done.vr6 = true;
      const [gx, gy] = dawnPx(TSP_WPOS.gate);
      [p.x,p.y] = [gx,gy];
      check(interactTarget().kind === 'sp_gate', 'existing bridge entry');
      check(!maelRestoreBridge('wood'), 'check materials before repair');
      giveItem('log1',6); giveItem('piedra',3);
      const beforeWood=logCount(),beforeStone=countItem('piedra');
      check(maelRestoreBridge('wood') && logCount() === beforeWood-6 && countItem('piedra') === beforeStone-3, 'wood route');
      p.inv.push({id:'tinte',q:2});
      check(!maelRestoreBridge('ink') && countItem('tinte') === 2, 'no second debit');
      check(loadLocal().maelBridge === 'wood', 'wood persisted');
      delete p.maelBridge;
      check(maelRestoreBridge('ink') && loadLocal().maelBridge === 'ink', 'ink route persisted');

      const border = makeSinPintar();
      setMap(border, ...dawnPx(maelMuralAt), 'down');
      p.quests.done.tsp1 = true;
      doInteract();
      check(loadLocal().maelMural === 1, 'first mural panel');
      p.quests.done.tsp3 = true;
      doInteract();
      check(loadLocal().maelMural === 5, 'additional panel');
      [p.x,p.y] = dawnPx(braceletAt);
      tmApply(p,true,'cefiro');
      doInteract();
      check(ACT.k === 'bracelet706', 'trial interaction');
      for (const [dir,anim] of BRACELET_POSES) {
        check(interactTarget()?.o?.xact === "braceletPose", "before pose k="+ACT.k+" owner "+(ACT.owner===p)+" map "+(ACT.map===G.map)+" step "+ACT.step+" x "+p.x+" y "+p.y);
        doInteract();
        check(p.dir === dir && p.anim === anim, 'pose '+dir+' '+anim+' got '+p.dir+' '+p.anim+' step '+ACT.step+' form '+tmFormId(p)+' target '+interactTarget()?.o?.xact);
      }
      check(loadLocal().braceletTrials.cefiro && !ACT.k, 'decorative core persisted');

      const door = G.world.doors.find(d => HOUSES[d.to] && !isUpper(d.to));
      (p.homes ??= {})[door.to] = {floor:0,f:{bed:'bed',table:'table',deco1:'plant'}};
      p.partner = Object.keys(ROM).find(k => NPCS[k]);
      setMap(G.world, ...dawnPx([door.x,door.y+2]), 'down');
      doInteract();
      check(ACT.k === 'outing706' && ACT.actors.length, 'family outing interaction');
      for (const at of ACT.points) {
        [p.x,p.y]=dawnPx(at);
        V33_TICKS.find(f => f.toString().includes("a.k !== 'outing706'"))(.016);
      }
      check(loadLocal().familyOuting.house === door.to && !ACT.k, 'keepsake persisted');
      const saved = loadLocal();
      check(saved.maelBridge === 'ink' && saved.braceletTrials.cefiro && saved.maelMural === 5,
            'all four progress fields in the same slot');
    }""")
    page.evaluate("""() => {
      const p=G.P, map=makeSkypiea();
      const check=(ok,label)=>{if(!ok)throw Error(label);};
      p.lv=690; p.skyjRuns=1; p.dawnBoat={skypiea:true};
      setMap(map,...dawnPx(EXP_SITE.maxim.at),'down');
      PARTY.id='';
      check(expMaximStart() && EXP.run.soloCrew?.id === SYRUP_USOPP, 'solo Usopp: '+JSON.stringify({map:G.map.id,lv:p.lv,runs:p.skyjRuns,helm:p.dawnHelm,dead:p.dead,exists:!!NPCS[SYRUP_USOPP],run:EXP.run?.key}));
      const solo=EXP.run;
      [p.x,p.y]=dawnPx(EXP_CONDUCTORS[0]);
      check(expRegionalAction() === 'exp_usopp0', 'solo prompt');
      expConductor(0);
      [solo.soloCrew.x,solo.soloCrew.y]=dawnPx(EXP_CONDUCTORS[0]);
      V33_TICKS.find(f=>f.toString().includes('r.soloStation'))(.016);
      check(solo.conductors[0]>G.t && solo.nextSupport>G.t, 'Usopp disables one station');
      expEnd(solo,false);
      check(solo.soloCrew.remove, 'Usopp cleanup');

      PARTY.id=NET.myId='leader';
      [p.x,p.y]=dawnPx(EXP_SITE.maxim.at);
      const peer={id:'peer',pt:'leader',map:SKYJ_ID,x:p.x,y:p.y};
      G.remote.set('peer',peer);
      check(expMaximStart() && EXP.run.session && !EXP.run.soloCrew, 'party gets native session');
      const run=EXP.run;
      [peer.x,peer.y]=dawnPx(EXP_CONDUCTORS[1]);
      const msg={k:'exp702',m:SKYJ_ID,v:'switch',s:run.session,j:1};
      nfxPlay(peer,{...msg,s:'leader-other'});
      check(run.conductors[1]===0,'other session ignored');
      nfxPlay(peer,msg);
      check(run.conductors[1]>G.t,'receiver turns off party station');
      [p.x,p.y]=dawnPx(EXP_CONDUCTORS[0]);
      check(expRegionalAction()==='exp_conductor0','party keeps station prompt');
      expConductor(0);
      check(run.conductors[0]>G.t,'local party station');
      G.remote.clear(); PARTY.id=''; expEnd(run,false);
    }""")
    page.reload()
    page.locator(".tslot [data-slot]").click()
    page.wait_for_function("G.P?.familyOuting")
    page.evaluate("""() => {
      const p=G.P;
      if (p.maelMural!==5 || p.maelBridge!=='ink' || !p.braceletTrials.cefiro || !p.homes[p.familyOuting.house])
        throw Error('progress lost on reload');
      const home=makeHome(p.familyOuting.house);
      setMap(home,home.exit.x*16+8,(home.exit.y-1)*16+8,'up');
      if (G.map.id!==p.familyOuting.house) throw Error('own house unavailable');
      const [x,y]=dawnPx([Math.floor(home.w/2),1]);
      WORLD_DRAW.find(f=>f.toString().includes('activityFrame'))(x-40,y-40);
      const pixel=[...ctx.getImageData(31*HDS,35*HDS,1,1).data].join(',');
      if(pixel!=='146,206,211,255')throw Error('keepsake frame did not render: '+pixel);
    }""")
    page.wait_for_timeout(500)
    assert not page.locator("#errlog").is_visible(), page.locator("#errlog").text_content()
    assert not errors, errors

    guest = browser.new_page(viewport={"width": 960, "height": 480})
    guest.on("pageerror", lambda error: errors.append(str(error)))
    guest.goto(sys.argv[1])
    guest.locator("#tNew").click()
    guest.locator('[data-c="transmutador"]').click()
    guest.locator("#ccName").fill("Invitado")
    guest.locator("#ccGo").click()
    if guest.locator("#introOk").is_visible():
        guest.locator("#introOk").click()
    guest.wait_for_function("G.P?.cls === 'transmutador'")
    setup = """role => {
      closeModal();
      const p=G.P, map=makeSkypiea();
      p.lv=690; p.skyjRuns=1; p.dawnBoat={skypiea:true};
      setMap(map,...dawnPx(EXP_SITE.maxim.at),'down');
      // Exchange real presence packets across pages without requiring ICE in CI.
      window.testPackets=[];
      const link={open:false,ids:new Set()};
      const channel={send:data=>window.testPackets.push(data)};
      RTC.role=role; RTC.links=[link];
      bindDc(link,channel);
      window.testChannel=channel;
      channel.onopen();
    }"""

    def relay(sender, receiver):
        packets = sender.evaluate("window.testPackets.splice(0)")
        receiver.evaluate(
            "packets => packets.forEach(data => window.testChannel.onmessage({data}))",
            packets,
        )

    page.evaluate(setup, "host")
    guest.evaluate(setup, "guest")
    relay(page, guest)
    guest.evaluate("netPresence(true)")
    relay(guest, page)
    for client in (page, guest):
        assert client.evaluate("partyNear().length === 1")
    assert page.evaluate("expMaximStart() && !!EXP.run.session && !EXP.run.soloCrew")
    relay(page, guest)
    assert guest.evaluate("EXP.peer?.until > G.t")
    assert guest.evaluate("expMaximStart() && !!EXP.run.session && !EXP.run.soloCrew")
    guest.evaluate("""() => {
      [G.P.x,G.P.y]=dawnPx(EXP_CONDUCTORS[1]);
      netPresence(true);
    }""")
    relay(guest, page)
    # upsertRemote interpolates coordinates on the next game frame.
    page.wait_for_function("partyNear().some(r=>dist2(r.x,r.y,...dawnPx(EXP_CONDUCTORS[1])) < 80**2)")
    guest.evaluate("expConductor(1)")
    relay(guest, page)
    assert page.evaluate("EXP.run?.conductors[1] > G.t")
    assert not errors, errors
    print("OK: mural, bridge, bracelet, family save, solo support and party conductors")
