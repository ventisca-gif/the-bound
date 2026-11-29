"""Exercise the weekend spawn, hunter combat and real damage paths in a browser."""
import base64
import os
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

out = Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("THEBOUND_CHROME", "/usr/bin/google-chrome"))
    page = browser.new_page(viewport={"width": 1080, "height": 720}, has_touch=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(sys.argv[1])
    page.locator("#tNew").click()
    page.locator("#ccName").fill("Ventisca prueba")
    page.locator("#ccGo").click()
    page.locator("#introOk").click()
    page.evaluate("""() => {
      window.checkLoom = (condition, message) => {if (!condition) throw Error(message);};
      wbOn = () => true;
      const p=G.P, x=WB_AT[0]*16+8, y=WB_AT[1]*16+8;
      p.lv=500; calcStats(p); p.hp=p.S.maxhp; p.ifr=1e5;
      setMap(G.world,x,y+85,'up');
    }""")
    page.wait_for_function("G.ents.some(m=>m.wb)&&AIH_LIST.length>=2")
    result = page.evaluate("""() => {
      const m=G.ents.find(m=>m.wb), p=G.P, allies=AIH_LIST.slice(0,2);
      checkLoom(m.atlas.fw===112 && m.atlas.img.height===480, 'new four-direction atlas');
      G.ents=G.ents.filter(e=>e.type!=='mob'||e===m);
      for (const [i,e] of allies.entries()) {
        e.x=m.x+(i ? 26 : -26); e.y=m.y+8; e.L=m.L;
        e.ai.tgt=null; e.ai.st='idle'; e.ai.t=0; e.ai.cd=0;
      }
      const ranking=p.wb?.d||0, hp=m.hp;
      p.target=m; m.state='fight'; m.mcd=15; m.busyT=0;
      for (const e of allies) updateNPC(e,.05);
      checkLoom(allies.every(e=>e.ai.tgt===m)&&m.hp<hp,'two hunters land real hits while targeted');
      checkLoom((p.wb?.d||0)===ranking,'hunters do not score for the player');
      const own=hitMob(m,20,{});
      checkLoom((p.wb?.d||0)>ranking && allies.every(e=>e.ai.tgt===m),'player scores without dismissing hunters');
      const victim=allies[0], original=Math.random;
      victim.ai.pots=0; victim.ai.dashCd=9;
      const stats=aihStats(victim.aih).S, oldAtk=m.atk;
      const victimHP=victim.ai.hpN=stats.maxhp;
      m.atk=Math.min(m.atk, stats.maxhp/(2*dmgRedP(stats.def,m.lv)));
      const playerHP=p.hp;
      victim.x=m.x-20;
      for (const e of AIH_LIST) {
        e.ai.tgt=null; e.ai.st=allies.includes(e)?'idle':'heal'; e.ai.t=2;
      }
      G.fx=[];
      m.state='idle';m.busyT=0;m.loomCounter=0;m.loomHasStruck=false;
      m.loomLastSummon=undefined;
      updateMob(m,.02);
      checkLoom(victim.ai.tgt===m,'boss engages a nearby available hunter before the player');
      allies[1].ai.t=0;
      const warning=G.fx.find(f=>f.type==='tele' && f.col==='rgba(198,86,246,0.35)');
      checkLoom(warning && warning.x===victim.x && warning.y===victim.y,'first attack targets a hunter');
      checkLoom(G.fx.filter(f=>f.type==='tele').length===1,'no simultaneous player attack');
      Math.random=()=>.5;
      try { warning.cb(warning); } finally { Math.random=original; m.atk=oldAtk; }
      checkLoom(victim.ai.hpN<victimHP && p.hp===playerHP,'first hit reaches the hunter only');
      m.busyT=0; m.loomCounter=0;
      updateMob(m,.02);
      const adds=G.ents.filter(e=>e.loomSummoner===m);
      checkLoom(adds.length===3&&adds.every(e=>e.mid==='cb_golem'),'native summon marks exactly its golems');
      const golem=adds[0], golemHP=golem.hp;
      const interceptor=allies[1];
      interceptor.ai.cd=0; interceptor.x=golem.x+4; interceptor.y=golem.y+3;
      updateNPC(interceptor,.05);
      checkLoom(interceptor.ai.tgt===golem && golem.hp<golemHP,'hunter switches and damages summoned golem');
      checkLoom(victim.ai.tgt===m,'one hunter keeps the Colossus engaged');
      for (const add of adds) add.remove=true;
      const otherId=Object.keys(BOSSES).find(k=>k!=='coloso_telar'&&BOSSES[k].art?.[0]==='hum');
      const other=spawnMob(otherId,500,m.x+22,m.y,m.L,null,true);
      const otherHP=other.hp;
      victim.ai.tgt=other; victim.ai.st='fight'; other._aih=victim;
      p.target=other;
      updateNPC(victim,.05);
      checkLoom(victim.ai.tgt===null && other.hp===otherHP,'hunters still yield all other bosses');
      other.remove=true;
      p.target=m;
      const restoreHP=m.hp;
      m.hp=2; loomHunterHit(m,victim); checkLoom(m.hp===1&&!m.dying,'hunter cannot kill boss');
      m.hp=restoreHP;
      m.dir='down'; setAnim(m,'idle'); m.busyT=0;
      window.loomFixture=m;
      return {playerHit:own,hunterDamage:Math.round(hp-restoreHP-own),counterDamage:victimHP-victim.ai.hpN};
    }""")
    page.screenshot(path=str(out / "coloso.png"))
    sheet = page.evaluate("""() => {
      const a=loomFixture.atlas,c=mkCanvas(896,264),g=c.getContext('2d');
      g.fillStyle='#251c30'; g.fillRect(0,0,c.width,c.height);
      g.imageSmoothingEnabled=false; g.font='bold 17px sans-serif'; g.fillStyle='#ffd88a';
      const names={down:'Frente',up:'Espalda',left:'Izquierda',right:'Derecha'};
      for (const dir of DIRS) {
        const i=DIRI[dir];g.drawImage(a.img,0,i*a.fh,a.fw,a.fh,i*224,24,224,240);
        g.fillText(names[dir],i*224+12,22);
      }
      return c.toDataURL().split(',')[1];
    }""")
    (out / "cuatro-direcciones.png").write_bytes(base64.b64decode(sheet))
    page.evaluate("""() => {
      const m=loomFixture,p=G.P, original=Math.random, moves=m.def.moves;
      for (const e of AIH_LIST) { e.ai.st='heal'; e.ai.tgt=null; e.ai.t=8; }
      p.x=m.x;p.y=m.y+18;p.L=m.L;p.ills={};p.inj=null;p.hp=p.S.maxhp;p.ifr=0;p.shield=0;
      p.S.dodge=0;p.S.def=0;p.battleRoll686=null;p._battleHp685=p.hp;SETTINGS.tear=false;
      m.atk=p.S.maxhp*.54 / (1.6 * dmgRedP(0,p.lv) * .902);m.mcd=-1;m.busyT=0;m.state='fight';m.loomCounter=Infinity;
      m.def.moves=['slam'];G.fx=[];
      try {
        updateMob(m,.016);
        const f=G.fx.find(f=>f.type==='tele'&&f.r===m.range+30);
        checkLoom(f&&!CUR_MOB,'native boss slam leaves deferred hit');
        Math.random=()=>.01;
        f.cb(f);
        checkLoom(p.hp<p.S.maxhp&&p.inj?.parts.ll?.k==='rota','deferred hit fractures one leg '+JSON.stringify({hp:p.hp,max:p.S.maxhp,inj:p.inj,paused:G.paused,ifr:p.ifr,dead:p.dead,src:f.cb.toString().slice(0,200)}));
        checkLoom(battleLevel685()>=2,'same real hit applies marks with clothing effects off');
        p.hp=p.S.maxhp;p.ifr=0;p.S.dodge=0;p.S.def=0;m.mcd=-1;m.busyT=0;m.def.moves=['volley'];
        m.atk=p.S.maxhp*.44 / (.8 * dmgRedP(0,p.lv) * .902);
        updateMob(m,.016);
        const shot=G.ents.find(e=>e.type==='proj'&&e.owner==='m');
        checkLoom(shot?.injurySource?.lv===m.lv,'projectile retains hostile source');
        shot.x=p.x;shot.y=p.y-8;updateProj(shot,0);
        checkLoom(p.inj?.parts.rl?.k==='rota' && injEffects(p).spd===.4,'second real hit fractures other leg');
        checkLoom(clinicQuote(p).cost>=6000,'Iris quotes both legs');
      } finally { m.def.moves=moves; Math.random=original; }
    }""")
    assert not errors, errors
    print("PASS", result)
