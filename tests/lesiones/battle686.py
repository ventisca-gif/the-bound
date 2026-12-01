"""Real game smoke checks and sample captures for 6.86."""
import base64, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

out = Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("THEBOUND_CHROME", "/usr/bin/chromium"), args=["--no-sandbox","--allow-file-access-from-files"])
    page = browser.new_page(viewport={"width":1150,"height":760},has_touch=True)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(sys.argv[1])
    page.locator("#tNew").click()
    page.locator("#ccName").fill("Ventisca prueba")
    page.locator("#ccGo").click()
    page.locator("#introOk").click()
    page.evaluate("""()=>{
      const P=G.P;const random=Math.random;
      const need=(ok,msg)=>{if(!ok)throw Error(msg)};
      window.need686=need;
      P._battleHp685=P.S.maxhp; P.hp=P.S.maxhp*.40; Math.random=()=>.60;
      battleSync685();need(battleLevel685()===0,'60 percent boundary');
      P.hp-=1;Math.random=()=>.59;battleSync685();need(battleLevel685()===2,'60 percent success');
      SETTINGS.tear=false;P.hp=P.S.maxhp*.18;battleSync685();
      need(battleLevel685()===3,'separate from clothing setting');
      P.dir='down';P.ifr=1e8;G.ents=G.ents.filter(e=>e.type!=='mob');Math.random=random;
      window.draws686=0;const draw=ctx.drawImage.bind(ctx);
      ctx.drawImage=(im,...a)=>{if([...BATTLE_RENDER685.frames.values()].some(f=>f.battle685===im))draws686++;return draw(im,...a)};
    }""")
    page.wait_for_function("draws686>0")
    page.screenshot(path=str(out/"marcas.png"))
    page.evaluate("""()=>{
      const P=G.P;P.hp=P.S.maxhp*.90;battleSync685();need686(battleLevel685()===3,'7.10: marks stay after healing');P.hp=P.S.maxhp;battleSync685();need686(battleLevel685()===3,'7.10: marks stay at full HP');battleClean685();need686(battleLevel685()===0,'7.10: Iris clears marks');
      const M=makeSpirit();setMap(M,23*16,22*16,'up');
      need686(G.ents.some(e=>e.id==='alla_guia'&&e.map===M.id),'guide');
      for(const candle of M.braz)candle.lit=0;
    }""")
    page.screenshot(path=str(out/"velas.png"))
    page.evaluate("openDialog(G.ents.find(e=>e.id==='alla_guia'))")
    page.get_by_text("Viajar al Más Allá",exact=True).click()
    page.wait_for_function("G.map.id==='mas_alla'&&!G.fading")
    page.evaluate("""()=>{
      const M=G.map;const seen=new Set();const q=[[46,71]];
      for(let i=0;i<q.length;i++){const [x,y]=q[i],k=M.I(x,y);if(seen.has(k)||blockedFor(M,x,y,0))continue;seen.add(k);q.push([x+1,y],[x-1,y],[x,y+1],[x,y-1]);}
      need686(seen.has(M.I(46,11)),'causeway connectivity');
      need686(blockedFor(M,0,0,0),'cloud collision');
      const y=43;setMap(M,Math.round(allaCenter(y))*16+8,y*16+8,'up');
    }""")
    overview=page.evaluate("""()=>{
      const m=G.map,c=mkCanvas(m.w*16,m.h*16),g=c.getContext('2d');
      for(let y=0;y<m.chh;y++)for(let x=0;x<m.cw;x++)g.drawImage(renderChunk(m,x,y),x*CHP,y*CHP);
      allaSanctuary(g,46*16+8,9*16+8);
      g.fillStyle='#fff0c3';g.strokeStyle='#5b4050';g.lineWidth=6;g.font='bold 54px sans-serif';
      g.strokeText('Más Allá',42,90);g.fillText('Más Allá',42,90);
      g.font='28px sans-serif';g.strokeText('Calzada del Alba',42,131);g.fillText('Calzada del Alba',42,131);
      return c.toDataURL();
    }""")
    (out/"mas-alla.png").write_bytes(base64.b64decode(overview.split(",")[1]))
    page.wait_for_timeout(420)
    page.screenshot(path=str(out/"calzada.png"))
    page.evaluate("setMap(G.map,46*16+8,13*16+8,'up')")
    page.wait_for_timeout(420)
    page.screenshot(path=str(out/"santuario.png"))
    page.evaluate("openDialog(G.ents.find(e=>e.id==='alla_vigilia'))")
    page.get_by_text("Volver al Mundo Espiritual",exact=True).click()
    page.wait_for_function("G.map.spirit&&!G.fading")
    page.evaluate("""()=>{
      const P=G.P;need686(G.map.braz.every(b=>!b.lit),'candles preserved');
      for(const candle of G.map.braz){P.x=candle.x;P.y=candle.y;const target=interactTarget();need686(target.kind==='braz','candle action');doInteract();}
      need686(G.map.braz.every(b=>b.lit),'all candles');
      setMap(G.world,120*16,110*16,'down');P.vol=150;
      const m={x:P.x+60,y:P.y,map:P.map,mid:SH_BOSS,dying:false};
      cqCast686();cqShanks686(m);need686(CQ_UI686.match?.boss===m,'Shanks window');
    }""")
    page.locator("#cqClash686").click()
    page.wait_for_function("CQ_UI686.match.score===1")
    page.screenshot(path=str(out/"choque.png"))
    page.evaluate("CQ_UI686.match=null;CQ_UI686.cast=null;CQ_UI686.button.hidden=true")
    other = browser.new_page()
    other.on("pageerror",lambda e:errors.append(str(e)))
    other.goto(sys.argv[1])
    other.locator("#tNew").click()
    other.locator("#ccName").fill("Rival prueba")
    other.locator("#ccGo").click()
    other.locator("#introOk").click()
    for client in (page,other):
        client.evaluate("""()=>{
          G.ents=G.ents.filter(e=>e.type!=='mob');
          setMap(G.world,120*16,110*16,'down');G.P.ifr=0;G.P.vol=150;
          PHN.c={raiseEvent:(_,packet)=>window.packet686=packet,myRoomMasterActorNr:()=>1};
          PHN.room='clash686';PHN.st='room';PVP.on=true;
        }""")
    def exchange(source,target,actor):
        packet=source.evaluate("()=>{netPresence(true);PHN.lastSend=-999;phnFlush();return packet686;}")
        target.evaluate("([packet,actor])=>phnRecv(1,packet,actor)",[packet,actor])
    exchange(page,other,2)
    exchange(other,page,3)
    page.evaluate("cqCast()")
    exchange(page,other,2)
    other.evaluate("cqCast()")
    exchange(other,page,3)
    exchange(page,other,2)
    assert page.evaluate("CQ_UI686.match.id") == other.evaluate("CQ_UI686.match.id")
    page.locator("#cqClash686").click()
    page.wait_for_timeout(220)
    page.locator("#cqClash686").click()
    other.locator("#cqClash686").click()
    exchange(page,other,2)
    exchange(other,page,3)
    for client in (page,other):
        client.wait_for_function("CQ_UI686.match?.finished")
    hp=other.evaluate("G.P.hp")
    exchange(page,other,2)
    exchange(other,page,3)
    page.wait_for_function("CQ_UI686.match?.resolved&&PVP.out.length===1")
    exchange(page,other,2)
    other.wait_for_function("CQ_UI686.match?.resolved")
    assert other.evaluate("G.P.hp") < hp
    assert other.evaluate("PVP.out.length") == 0
    assert not errors,errors
    print("PASS: marks drawn, 60% boundary, healing, guide NPC, walkable causeway, return, three candle actions and clash button")
