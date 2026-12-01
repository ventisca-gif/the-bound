"""Cosmetic HP marks, retained torn clothes, Iris, adrenaline, native bodies, LAN and Photon."""
import base64,io,json,os,shutil,sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
out=Path(sys.argv[2] if len(sys.argv)>2 else 'tools/dev/muestras/battle685');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('THEBOUND_CHROME') or shutil.which('google-chrome') or '/tmp/chromium',args=['--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required','--disable-features=WebRtcHideLocalIpsWithMdns','--allow-loopback-in-peer-connection','--force-webrtc-ip-handling-policy=default_public_and_private_interfaces'])
 pages=[];errors=[]
 for n in range(2):
  pg=b.new_context(viewport={'width':1100,'height':720},has_touch=True).new_page();pg.on('pageerror',lambda e:errors.append(str(e)));pg.on('console',lambda m:errors.append(m.text) if m.type=='warning' and 'hook ' in m.text else None);pg.route('https://raw.githubusercontent.com/**/update/version.json*',lambda r:r.abort());pg.goto(sys.argv[1]);pg.locator('#tNew').click();pg.locator('#ccName').fill('Marcas '+str(n));pg.locator('#ccGo').click();pg.locator('#introOk').click();pages.append(pg)
 A,B=pages
 A.evaluate('window.ensure=(ok,msg)=>{if(!ok)throw Error(msg)};G.P.ifr=1e8;G.ents=G.ents.filter(e=>e.type!=="mob")')
 levels=A.evaluate('''()=>{const P=G.P;P.battleClean685=false;const max=P.S.maxhp,stats=JSON.stringify(P.S);let rows=[];const random=Math.random;Math.random=()=>.1;for(const [f,l] of [[1,0],[.75,0],[.749,1],[.5,1],[.499,2],[.25,2],[.249,3],[.1,3],[.099,4]]){P.hp=max*f;battleSync685();ensure(battleLevel685(P)===l,'HP tier '+f);rows.push({hp:f,level:l});}P.hp=max*.2;battleSync685();ensure(P.tear===2,'existing tear25');P.hp=max*.3;battleSync685();ensure(P.tear===2,'existing tear32');P.hp=max*.4;battleSync685();ensure(P.tear===1,'existing tear50');P.hp=max*.55;battleSync685();ensure(P.tear===1,'existing hysteresis');P.hp=max*.6;battleSync685();ensure(P.tear===0,'existing repair60');ensure(JSON.stringify(P.S)===stats,'cosmetics changed stats');Math.random=random;return rows;}''')
 adrenaline=A.evaluate('''()=>{const P=G.P;P.battleClean685=false;P.hp=P.S.maxhp*.14;P.adrenalCd685=0;ensure(!adrenaline685(P,()=>.3),'30 percent boundary');ensure(P.adrenalCd685===0,'failed roll cooldown');ensure(adrenaline685(P,()=>.299999),'activation');ensure(P.buff.spdP===20&&P.buff.atkP===15,'buff values');ensure(P.buffs.find(b=>b.id==='adrenalina685').t===5&&P.adrenalCd685===30,'duration/cooldown');ensure(!adrenaline685(P,()=>0),'repeat cooldown');removeBuff(P,'adrenalina685');ensure(!P.buff.spdP&&!P.buff.atkP&&P.adrenalCd685===30,'buff end/cooldown');const save=serializeP(P);ensure(save.adrenalCd685===30,'cooldown save');P.adrenalCd685=0;P.hp=P.S.maxhp*.151;ensure(!adrenaline685(P,()=>0),'outside danger');P.hp=0;ensure(!adrenaline685(P,()=>0),'lethal');P.hp=P.S.maxhp*.14;P.dead=true;ensure(!adrenaline685(P,()=>0),'dead');P.dead=false;P.hp=P.S.maxhp;return {chance:.3,threshold:.15,duration:5,cooldown:30,speed:20,attack:15};}''')
 # Five-second expiry also holds when a riding/boat wrapper bypasses normal buff decay.
 A.evaluate("()=>{const P=G.P,t=G.t;P.hp=P.S.maxhp*.14;P.adrenalCd685=0;ensure(adrenaline685(P,()=>0),'mounted activation');P.riding={};G.t+=5.01;battleTick685(5.01);ensure(!P.buffs.some(b=>b.id==='adrenalina685')&&P.adrenalCd685<25,'mounted expiry');P.riding=null;G.t=t;P.adrenalCd685=0;}")
 # Actual accepted damage: shields/dodges cannot proc; successful damage can, with no healing/resurrection.
 actual=A.evaluate('''()=>{const P=G.P,rand=Math.random;Math.random=()=>.2;P.fruit=null;P.inj=null;P.adrenalCd685=0;P.S.dodge=0;P.S.def=0;P.hp=P.S.maxhp*.14;const hp=P.hp;P.ifr=10;hurtPlayer(1,{lv:P.lv});ensure(P.adrenalCd685===0,'invulnerable proc');P.ifr=0;P.shield=100;hurtPlayer(1,{lv:P.lv});ensure(P.adrenalCd685===0&&P.hp===hp,'shield proc');P.shield=0;P.S.dodge=100;hurtPlayer(1,{lv:P.lv});ensure(P.adrenalCd685===0,'dodge proc');P.S.dodge=0;P.ifr=0;hurtPlayer(1,{lv:P.lv});ensure(P.adrenalCd685===30&&P.hp<hp&&P.buffs.some(b=>b.id==='adrenalina685'),'real hit proc');Math.random=rand;removeBuff(P,'adrenalina685');P.ifr=1e8;return {acceptedHit:true,shieldSafe:true,dodgeSafe:true,invulnerabilitySafe:true};}''')
 # Real game clock expires the buff at five seconds; the 30-second activation cooldown continues.
 A.evaluate("G.P.hp=G.P.S.maxhp*.14;G.P.adrenalCd685=0;adrenaline685(G.P,()=>0)")
 A.wait_for_function("document.querySelector('#buffs .buff[title=\"Adrenalina\"]')")
 A.screenshot(path=str(out/'adrenalina-en-juego.png'))
 A.wait_for_function("!G.P.buffs.some(b=>b.id==='adrenalina685')",timeout=8000)
 assert A.evaluate('G.P.adrenalCd685>20&&G.P.adrenalCd685<26')
 # Real clinic: light cosmetic treatment, insufficient funds, stale quote and double tap. Clothes stay torn.
 A.evaluate('G.P.inj=null;G.P.ills={};G.P.hp=G.P.S.maxhp*.2;G.P.battleClean685=false;G.P.battleRoll686=true;battleSync685();G.P.gold=1;clinicMenu()')
 assert A.locator('#clCure').is_visible();A.locator('#clCure').click();assert A.evaluate('G.P.gold===1&&!G.P.battleClean685')
 treatment=A.evaluate('''()=>{const P=G.P,tear=P.tear,hp=P.hp,stats=JSON.stringify(P.S);P.gold=500;const quote=clinicQuote(P),pay=$('#clCure').onclick;ensure(quote.cost===100&&quote.injuries[0].id==='battle685','simple treatment');pay();pay();battleSync685();ensure(P.gold===400&&P.battleClean685&&battleLevel685(P)===0,'treatment/double tap');ensure(P.tear===tear&&P.hp===hp&&JSON.stringify(P.S)===stats,'doctor changed clothes/HP/stats');ensure(loadLocal().battleClean685===true,'clean saved');P.hp-=1;battleSync685();ensure(!P.battleClean685&&battleLevel685(P)===3,'new hit brings marks back');return {price:quote.cost,clothesUnchanged:true,hpUnchanged:true,doubleTapSafe:true};}''')
 # 7.10: las marcas ya no se van con la vida; el presupuesto queda viejo si cambian las marcas (aquí, limpieza directa)
 A.evaluate('clinicMenu();battleClean685();G.P.gold=500')
 A.locator('#clCure').click();assert A.evaluate('G.P.gold===500'), 'stale quote charged'
 A.evaluate('closeModal();closePanel();G.P.hp=G.P.S.maxhp;G.P.battleClean685=false;G.P.battleRoll686=true;battleSync685()')
 persist=A.evaluate('''()=>{const P=G.P,r=Math.random;Math.random=()=>.1;P.marks685=0;P.battleClean685=false;P.battleRoll686=true;P.hp=P.S.maxhp*.2;battleSync685();ensure(battleLevel685(P)===3,'7.10 hit');P.hp=P.S.maxhp;battleSync685();ensure(battleLevel685(P)===3,'7.10 marks stay at full HP');playerDie();if(P.downed)giveUpDown();revive();battleSync685();ensure(battleLevel685(P)===3&&!P.dead&&!P.downed,'7.10 marks stay after death');markDirty(true);saveGame();ensure(loadLocal().marks685===3,'7.10 marks saved');battleClean685();ensure(battleLevel685(P)===0&&loadLocal().marks685===0,'7.10 Iris clears');Math.random=r;return true;}''')
 A.wait_for_timeout(3500);A.evaluate('closeModal();closePanel();G.paused=false')  # pantalla de muerte y viaje al pueblo tras revive()
 # All 22 bodies and directions, four tiers and animation frames; silhouette stays unchanged.
 bodies=A.evaluate('''()=>{let cases=0,changed=0,lip=0;for(const g of ['m','f'])for(let bt=0;bt<BODY_T[g].length;bt++){const L=heroLook('guerrero',normApp({...DEF_APP,g,bt,hs:g==='f'?0:2}),{body:4,legs:4,feet:4},{},{}),atlas=buildHeroAtlas(L);for(const dir of DIRS)for(const anim of ['idle','walk','atk','cast'])for(let frame=0;frame<ANIMS[anim][1];frame++)for(let tier=1;tier<=4;tier++){const F=battleFrame685(atlas,dir,anim,frame,tier),c=F.battle685,x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height).data;ensure(d.some((v,i)=>i%4===3&&v),'empty frame');let base=mkCanvas(96,96),bx=base.getContext('2d');hdEnsure(atlas,atlas.idx[anim]+frame,DIRI[dir],true);atlasBlit(bx,atlas,atlas.idx[anim]+frame,DIRI[dir],0,0,96,96);const before=bx.getImageData(0,0,96,96).data;let diff=0;for(let i=0;i<d.length;i+=4){if(!!d[i+3]!==!!before[i+3])throw Error('silhouette '+g+bt+dir);if(d[i]!==before[i]||d[i+1]!==before[i+1]||d[i+2]!==before[i+2])diff++;}ensure(diff>0,'no marks '+g+bt+dir);changed+=diff;cases++;} }ensure(BATTLE_RENDER685.frames.size<=96,'cache');return {bodies:22,cases,changedPixels:changed,cache:BATTLE_RENDER685.frames.size};}''')
 # Every registered torso cosmetic works through the same masks, including clothes introduced in future.
 outfits=A.evaluate('''()=>{let n=0;for(const [id,C] of Object.entries(COSM)){if(C.slot!=='body')continue;for(const g of ['m','f']){const L=heroLook('guerrero',normApp({...DEF_APP,g,bt:g==='f'?11:9}),{body:4,legs:4,feet:4},{body:id},{}),atlas=buildHeroAtlas(L);for(const dir of DIRS){const f=battleFrame685(atlas,dir,'walk',1,4);ensure(f?.battle685,'cosmetic '+id);n++;}}}return {outfitDirections:n};}''')
 # Fractures and crawling are retained in the decorated frame without changing the native face dimensions.
 A.evaluate('''()=>{const P=G.P;P.hp=P.S.maxhp*.08;P.battleClean685=false;P.battleRoll686=true;P.inj={v:2,parts:{ll:{k:'rota',d:calDay()},rl:{k:'rota',d:calDay()},ra:{k:'rota',d:calDay()}}};P.inj=injNormalize(P.inj);calcStats(P);battleSync685();window.battleWorld=0;const draw=ctx.drawImage.bind(ctx);ctx.drawImage=function(im,...a){if([...BATTLE_RENDER685.frames.values()].some(f=>f.battle685===im))battleWorld++;return draw(im,...a);};closeModal();closePanel();}''')
 A.wait_for_function('battleWorld>0');A.screenshot(path=str(out/'rasgunos-arrastre-en-juego.png'))
 A.evaluate('markDirty(true);saveGame()');saved_cd=A.evaluate('loadLocal().adrenalCd685');A.reload();A.locator('#tslots [data-slot]').first.click();A.wait_for_function('!!G.P?.S');assert A.evaluate('G.P.adrenalCd685')>0 and A.evaluate('G.P.adrenalCd685')<=saved_cd
 B.evaluate("()=>{window.remoteMarks685=0;const draw=ctx.drawImage.bind(ctx);ctx.drawImage=function(im,...a){if([...BATTLE_RENDER685.frames.values()].some(f=>f.battle685===im))remoteMarks685++;return draw(im,...a);};}")
 # Real WebRTC LAN, and independent Photon protocol: cosmetic and adrenaline state clear explicitly.
 if '--no-rtc' not in sys.argv:
  A.evaluate('ICE.iceServers=[];rtcHostStart()');A.wait_for_function('rtcUI.code.length>20');B.evaluate('(c)=>{ICE.iceServers=[];return rtcJoin(c)}',A.evaluate('rtcUI.code'));B.wait_for_function('rtcUI.code.length>20');A.evaluate('(c)=>rtcHostAccept(c)',B.evaluate('rtcUI.code'))
  for pg in (A,B):pg.wait_for_function('rtcOpen()',timeout=20000);pg.evaluate('closeModal();closePanel()')
  B.wait_for_function('[...G.remote.values()].some(r=>r.rtc)')
  assert A.evaluate("G.P.hp=G.P.S.maxhp*.08;G.P.battleClean685=false;G.P.battleRoll686=true;G.P.adrenalCd685=0;battleSync685();adrenaline685(G.P,()=>0)")
  A.evaluate("netPresence(true)")
  B.wait_for_function('[...G.remote.values()].some(r=>r.rtc&&r.battleLevel685===4&&r.ad685)');B.wait_for_function('remoteMarks685>0')
  A.evaluate("battleClean685();removeBuff(G.P,'adrenalina685');netPresence(true)");B.wait_for_function('[...G.remote.values()].every(r=>!r.rtc||r.battleLevel685===0&&!r.ad685)')
  for pg in (A,B):
   pg.evaluate("setMap(G.world,120*16,110*16,'down');G.ents=G.ents.filter(e=>e.type!=='mob');G.P.hp=G.P.S.maxhp;G.P.ifr=0;G.P.S.dodge=0;G.P.vol=150;PVP.on=true;netPresence(true)")
  for pg in (A,B):
   pg.wait_for_function("[...G.remote.values()].some(r=>r.rtc&&r.pvp&&r.map===G.P.map)")
  A.evaluate("cqCast()")
  B.wait_for_function("[...G.remote.values()].some(r=>r.rtc&&r.cast686)")
  B.evaluate("cqCast()")
  for pg in (A,B):pg.wait_for_function("CQ_UI686.match")
  hp=B.evaluate("G.P.hp")
  A.locator('#cqClash686').click()
  A.wait_for_timeout(220)
  A.locator('#cqClash686').click()
  B.locator('#cqClash686').click()
  B.wait_for_function("(hp)=>G.P.hp<hp",arg=hp,timeout=10000)
  for pg in (A,B):pg.evaluate("PVP.on=false;PVP.out=[];CQ_UI686.match=null;CQ_UI686.cast=null;CQ_UI686.button.hidden=true;rtcEnd()")
  A.evaluate("G.P.hp=G.P.S.maxhp*.08;G.P.battleRoll686=true")
 for pg in (A,B):pg.evaluate("PHN.c={raiseEvent:(code,data)=>{window.battlePacket=data},myRoomMasterActorNr:()=>1};PHN.room='battle-test';PHN.st='room';PHN.priv=false;PHN.lastSend=-999;closeModal();closePanel()")
 B.evaluate('remoteMarks685=0')
 A.evaluate("G.P.battleClean685=false;G.P.battleRoll686=true;G.P.adrenalCd685=0;adrenaline685(G.P,()=>0);netPresence(true);PHN.lastSend=-999;phnFlush()");B.evaluate('(p)=>phnRecv(1,p,2)',A.evaluate('battlePacket'));assert B.evaluate("G.remote.get('phn:2').battleLevel685===4&&G.remote.get('phn:2').ad685");B.wait_for_function('remoteMarks685>0')
 A.evaluate("battleClean685();removeBuff(G.P,'adrenalina685');netPresence(true);PHN.lastSend=-999;phnFlush()");B.evaluate('(p)=>phnRecv(1,p,2)',A.evaluate('battlePacket'));assert B.evaluate("G.remote.get('phn:2').battleLevel685===0&&!G.remote.get('phn:2').ad685")
 # An accepted hostile PvP packet uses the same real damage gate for adrenaline.
 to=B.evaluate('NET.myId');A.evaluate("to=>{PVP.on=true;PVP.out=[{to,d:2,s:100}];netPresence(true);PHN.lastSend=-999;phnFlush()}",to)
 B.evaluate("packet=>{const rand=Math.random;Math.random=()=>.2;try{closeModal();closePanel();PVP.on=true;G.P.hp=G.P.S.maxhp*.14;G.P.ifr=0;G.P.shield=0;G.P.S.dodge=0;G.P.S.def=0;G.P.adrenalCd685=0;phnRecv(1,packet,2);}finally{Math.random=rand}}",A.evaluate('battlePacket'))
 if not B.evaluate("G.P.adrenalCd685>29&&G.P.adrenalCd685<=30&&G.P.buffs.some(b=>b.id==='adrenalina685')"):
  print('PVP DEBUG',B.evaluate("({paused:G.paused,hp:G.P.hp,max:G.P.S.maxhp,cd:G.P.adrenalCd685,dead:G.P.dead,down:G.P.downed,ifr:G.P.ifr,duel:!!DUEL,remote:[...G.remote.values()].map(r=>({pvp:r.pvp,map:r.map,pvSeen:r.pvSeen}))})"),A.evaluate('JSON.parse(battlePacket).pv'),flush=True)
  raise AssertionError('PvP did not trigger adrenaline')
 B.evaluate("PVP.on=false;removeBuff(G.P,'adrenalina685')");A.evaluate('PVP.on=false;PVP.out=[]')
 for pg in (A,B):pg.evaluate("PHN.c=null;PHN.room=null;PHN.st='off'")
 # Enlarged examples from the actual native renderer, with the pre-existing torn garment tiers retained.
 frames=[]
 for frame in range(4):
  data=A.evaluate('''frame=>{const c=mkCanvas(1200,620),x=c.getContext('2d');x.fillStyle='#1c3139';x.fillRect(0,0,1200,620);x.fillStyle='#f3e5c7';x.font='bold 24px sans-serif';x.fillText('THE BOUND · Marcas de combate sobre la ropa existente',18,32);const labels=['100 % · sano','65 % · rasguños','40 % · moretones','20 % · labio','8 % · crítico'];labels.forEach((s,i)=>{x.font='bold 16px sans-serif';x.fillText(s,12+i*240,70);});for(const [j,g] of ['m','f'].entries())for(let i=0;i<5;i++){const L=heroLook('guerrero',normApp({...DEF_APP,g,bt:2,hs:g==='f'?0:2}),{body:4,legs:4,feet:4},{},{});L.weapon=null;L.back=null;L.tear=i>=3?2:i===2?1:0;const a=buildHeroAtlas(L);hdEnsure(a,a.idx.idle+frame%2,DIRI.down,true);const F=i?battleFrame685(a,'down','idle',frame%2,i):a;x.fillStyle=j?'#29444a':'#263e45';x.fillRect(i*240+5,85+j*260,230,250);x.imageSmoothingEnabled=false;atlasBlit(x,F,i?0:a.idx.idle+frame%2,DIRI.down,i*240+22,95+j*260,196,196);x.fillStyle='#d3e1de';x.font='15px sans-serif';x.fillText(g==='m'?'Masculino':'Femenino',i*240+17,320+j*260);}return c.toDataURL();}''',frame)
  raw=base64.b64decode(data.split(',')[1]);frames.append(Image.open(io.BytesIO(raw)).convert('RGBA'))
  if frame==0:(out/'marcas.png').write_bytes(raw)
 frames[0].save(out/'marcas.gif',save_all=True,append_images=frames[1:],duration=250,loop=0,disposal=2)
 assert not errors,errors
 result={**actual,**bodies,**outfits,'marksPersist710':persist,'thresholds':levels,'adrenaline':adrenaline,'clinic':treatment,'realWebRTC':'--no-rtc' not in sys.argv,'photonProtocol':True,'errors':errors};(out/'verification.json').write_text(json.dumps(result,indent=2));print(json.dumps(result));b.close()
