"""Drum Island ship, story, armor, wardrobe, and recruitment through the game."""
import base64, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path(sys.argv[2]);out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get("THEBOUND_CHROME","/usr/bin/google-chrome"))
 page=browser.new_page(viewport={"width":1100,"height":720},has_touch=True)
 errors=[]
 page.on("pageerror",lambda e:errors.append(str(e)))
 page.on("console",lambda m:errors.append(m.text) if m.type=="warning" and "hook " in m.text else None)
 page.goto(sys.argv[1]);page.add_style_tag(content="#cine{animation:none!important}")
 page.locator("#tNew").click();page.locator("#ccName").fill("Ventisca");page.locator("#ccGo").click();page.locator("#introOk").click()
 page.evaluate("""() => {
  window.drCheck=(ok,msg)=>{if(!ok)throw Error(msg)};
  const P=G.P,M=makeGrandLine(),at=dawnPx(DRUM_MOOR);
  drCheck(!!M.drum&&dawnSurface(M,...at,18),'Drum berth in Grand Line');
  P.lv=649;P.dawnCrewJoined=1;P.baratieSanji=1;P.dawnHelm=dawnHelm('skiff',null);
  setMap(M,...at,'up');[P.x,P.y]=at;
  drCheck(drDockKey()==='dr_lock','level gate');
  P.lv=650;calcStats(P);P.hp=P.S.maxhp;P.ifr=1e5;
  drCheck(drDockKey()==='dr_land','level 650 dock');
 }""")
 page.wait_for_function("DR_ASSET.cast&&DR_ASSET.luffy&&DR_ASSET.chopper&&DR_ASSET.forms&&DR_ASSET.fx")
 page.screenshot(path=str(out/"muelle.png"))
 page.evaluate("XACT.dr_land[2]()")
 page.wait_for_function("drOnFoot()&&!G.fading")
 page.evaluate("""() => {
  const P=G.P,M=G.map;
  drCheck(!blockedFor(M,P.x>>4,P.y>>4,P.L),'land walkable');
  drCheck(G.ents.some(e=>e.id==='dr_dalton'),'native Dalton NPC');
  window.drBefore=crewPowerInfo(P).bonus;
  drCheck(selvaRestoreStay(Object.assign({},P,{rmaStay:serializeP(P).rmaStay})).map===M,'shore save restores');
  drStart();
 }""")
 def scene(name):
  page.evaluate("CINE.t=2")
  page.wait_for_timeout(180)
  page.locator("#cineC").screenshot(path=str(out/name))
  page.locator("#cineX").click()
 scene("llegada.png")
 for i in range(5):
  page.evaluate("""() => {
   const r=DR_RUN.active,p=G.P;drCheck(r?.at,'quest target exists');
   closeModal();closePanel();closeDialog();G.paused=false;
   [p.x,p.y]=r.at;p.y+=48;p.ifr=1e5;updateCamera(0,true);
   V33_TICKS.find(f=>f.toString().includes('const r=DR_RUN.active,p=G.P,M=G.map'))?.(.016);
  }""")
  page.wait_for_function("DR_RUN.active?.boss")
  page.evaluate("""() => {
   const m=DR_RUN.active.boss;
   m.stun=100;m.dir='down';
   const move=m.def.moves.find(id=>id.startsWith('dr_'));
   bossMove(m,move);
   drCheck(G.fx.some(f=>f.type==='drumArt'),'generated boss effect');
  }""")
  page.wait_for_timeout(200)
  page.evaluate("closeModal();closePanel();closeDialog();for(const f of G.fx)if(f.type==='drumArt')f.t=f.dur*.7;for(const e of G.ents)e.chat=null")
  page.screenshot(path=str(out/f"combate-{i}.png"),style='#modal,#panel,#dialog{display:none!important}')
  page.evaluate("""() => {
   const m=DR_RUN.active.boss;
   for(const row of DR_LOOT[m.mid])(G.P.drumPity||={})[row.id]=row.pity-1;
   hitMob(m,1e12,{});
  }""")
  if i in (2,4):scene("cura.png" if i==2 else "despedida.png")
 page.evaluate("""() => {
  const p=G.P;
  drCheck(p.drumRuns===1&&crewPowerInfo(p).bonus>drBefore,'first clear crew bonus');
  const b=crewPowerInfo(p).bonus;p.drumRuns++;
  drCheck(crewPowerInfo(p).bonus===b,'replay gives no additional bonus');
  drCheck(countItem('dr_b53')&&countItem('dr_b54')&&p.wardrobe.includes('c_dr_manto'),'armor and cosmetic pity');
  drCheck(!canEquip('dr_b53')&&!!canEquip('dr_b54'),'armor levels');
  drCheck(p.drumLuffyCoat&&npcAtlas(DR_LUF)===drAtlas('luffy'),'Luffy wardrobe atlas');
  const npc=G.ents.find(e=>e.id===DR_CH),opts=[];
  drCheck(!!npc,'recruitable Chopper NPC');
  for(const f of DLG_HOOKS)f(npc,opts);
  opts.find(o=>o.label==='Reclutar a Chopper').fn();
  drCheck(p.drumChopper&&(dawnCrewAvailable(p)&32)&&npc.remove,'crew recruitment replaces castle NPC');
  p.dawnCrewAshore=33;
  p.target=spawnMob('dr_lapahn',650,p.x+36,p.y,0,null,true);p.target.stun=100;p.target.state='fight';
  G.map.glpCrew.trail=[[p.x,p.y]];G.map.glpCrew.lastTrail=G.t;
  dawnCrewFollow(G.map,p,.016,G.map.glpCrew||={});
  const e=G.map.glpCrew.crew[5];
  drCheck(e?.id===DR_CH,'standby and shore roster');
  if(!e.crewPose){e.x=p.x;e.y=p.y;e.nextAssist=0;dawnCrewFollow(G.map,p,.016,G.map.glpCrew);}
  drCheck(e.crewPose&&G.fx.some(f=>f.type==='crewTechnique')&&e.drumForm!=null,'uses native technique AI and form');
  drCheck(crewTechniqueLocked(DR_LUF,5,{})&&!crewTechniqueLocked(DR_LUF,5,p),'Luffy unlocks two new attacks');

 }""")
 page.evaluate("closeModal();closePanel();closeDialog();updateCamera(0,true)")
 page.screenshot(path=str(out/"chopper.png"),style="#modal,#panel,#dialog{display:none!important}")
 art=page.evaluate("""() => {
  const grid=mkCanvas(720,760),g=grid.getContext('2d');g.fillStyle='#202d42';g.fillRect(0,0,720,760);g.imageSmoothingEnabled=false;
  g.font='bold 15px sans-serif';g.fillStyle='#e5f1fd';
  const dirs=['down','up','left','right'], labels=['Frente','Espalda','Izquierda','Derecha'];
  for(const [i,d] of dirs.entries())g.fillText(labels[i],i*170+87,21);
  const rows=[['chopper','Reposo','idle',0],['chopper','Paso 1','walk',1],['chopper','Paso 2','walk',3],['chopper','Ataque','atk',1],['form0','Heavy Point','idle',0],['form1','Horn Point','idle',0],['form2','Arm Point','idle',0],['form3','Guard Point','idle',0]];
  for(const [j,[id,label,anim,f]] of rows.entries()){
   const atlas=drAtlas(id);g.fillText(label,8,97+j*92);
   dirs.forEach((d,i)=>atlasBlit(g,atlas,(atlas.idx[anim]??atlas.idx.idle)+f,DIRI[d],i*160+80,24+j*92,91,91));
  }
  return grid.toDataURL().split(',')[1];
 }""")
 (out/"chopper-cuatro-direcciones.png").write_bytes(base64.b64decode(art))
 armor=page.evaluate("""() => {
  const c=mkCanvas(760,400),g=c.getContext('2d');g.fillStyle='#202d42';g.fillRect(0,0,760,400);
  g.fillStyle='#e5f1fd';g.font='bold 15px sans-serif';g.imageSmoothingEnabled=false;
  for(const [j,[tier,gender]] of [[53,'m'],[53,'f'],[54,'m'],[54,'f']].entries()){
   const app=normApp({...DEF_APP,g:gender}),gear={head:tier,body:tier,legs:tier,feet:tier,weapon:0};
   const a=buildHeroAtlas(heroLook('guerrero',app,gear,{},{}));
   g.fillText((tier===53?'Nv. 650':'Nv. 700')+' · '+(gender==='m'?'Masculino':'Femenino'),10,44+j*91);
   for(const [i,d] of ['down','up','left','right'].entries())atlasBlit(g,a,a.idx.idle,DIRI[d],165+i*130,6+j*91,82,82);
  }
  return c.toDataURL().split(',')[1];
 }""")
 (out/"armaduras-650-700.png").write_bytes(base64.b64decode(armor))
 luffy=page.evaluate("""() => {
  const c=mkCanvas(720,372),g=c.getContext('2d');g.fillStyle='#233147';g.fillRect(0,0,720,372);g.imageSmoothingEnabled=false;
  g.fillStyle='#f0eac9';g.font='bold 15px sans-serif';
  const dirs=['down','up','left','right'],labels=['Frente','Espalda','Izquierda','Derecha'];
  dirs.forEach((_,i)=>g.fillText(labels[i],110+i*152,22));
  const a=npcAtlas(DR_LUF);
  for(const [row,[label,anim,frame]] of [['Reposo','idle',0],['Caminata','walk',1],['Ataque','atk',1]].entries()){
   g.fillText(label,10,97+row*100);
   dirs.forEach((d,i)=>atlasBlit(g,a,a.idx[anim]+frame,DIRI[d],92+i*152,27+row*100,100,100));
  }
  return c.toDataURL().split(',')[1];
 }""")
 (out/"luffy-abrigo.png").write_bytes(base64.b64decode(luffy))
 stats=page.evaluate("""() => {
  const d=BOSSES.dr_wapol;
  return [600,630,650,700].map(lv=>({lv,...mobStats(d,lv,true),speed:d.spd,range:d.r}));
 }""")
 assert not errors,errors
 print("PASS",stats)
