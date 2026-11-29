"""Per-limb injuries: real damage, clinic, migration, bodies, world renderer, LAN and Photon protocol."""
import base64,io,json,os,shutil,sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
out=Path(sys.argv[2] if len(sys.argv)>2 else 'tools/dev/muestras/lesiones682');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('THEBOUND_CHROME') or shutil.which('google-chrome') or '/tmp/chromium',args=['--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required','--disable-features=WebRtcHideLocalIpsWithMdns','--allow-loopback-in-peer-connection','--force-webrtc-ip-handling-policy=default_public_and_private_interfaces'])
 pages=[];errors=[]
 for i in range(2):
  pg=b.new_context(viewport={'width':1000,'height':650},has_touch=True).new_page();pg.on('pageerror',lambda e:errors.append(str(e)));pg.on('console',lambda m:errors.append(m.text) if m.type=='warning' and 'hook ' in m.text else None)
  pg.route('https://raw.githubusercontent.com/**/update/version.json*',lambda r:r.abort());pg.goto(sys.argv[1]);pg.locator('#tNew').click();pg.locator('#ccName').fill(['Lesiones A','Lesiones B'][i]);pg.locator('#ccGo').click();pg.locator('#introOk').click();pages.append(pg)
 A,B=pages
 unit=A.evaluate('''()=>{const P=G.P,rand=Math.random;Math.random=()=>.02;P.lv=100;P.hp=P.S.maxhp;P.inj=null;const max=P.S.maxhp;
  injMaybe({lv:114},max*.249);if(P.inj)throw Error('weak injury');
  injMaybe({lv:115},1);if(P.inj?.parts.ll?.k!=='cojera')throw Error('gap15');
  P.inj=null;injMaybe({lv:100},P.S.maxhp*.25);if(P.inj?.parts.ll?.k!=='cojera')throw Error('quarter');
  P.inj=null;injMaybe({lv:100},P.S.maxhp*.35001);if(P.inj?.parts.ll?.k!=='rota')throw Error('severe');
  P.inj=null;for(let i=0;i<4;i++)injMaybe({lv:125},1);if(Object.keys(P.inj.parts).length!==4)throw Error('accumulate');
  P.hp=P.S.maxhp; // Isolate the limb-only quote from the new cosmetic cleaning service.
  if(injEffects(P).spd!==.4||injEffects(P).atk!==.75||clinicQuote(P).cost!==12000)throw Error('effects/cost');
  const unchanged=JSON.stringify(P.inj);injMaybe({lv:125},1);if(JSON.stringify(P.inj)!==unchanged)throw Error('duplicate renew');
  const save=serializeP(P);if(Object.keys(save.inj.parts).length!==4)throw Error('save');
  const old=injNormalize({k:'rota',d:calDay()});if(Object.keys(old.parts).length!==1||!old.parts.rl)throw Error('migration');
  if(injNormalize({k:'__proto__'})||injReadWire([2,2,2,2,2])||injReadWire([0,0,1,0,0])||injReadWire([2]))throw Error('invalid');
  const expired=injNormalize({v:2,parts:{ll:{k:'rota',d:0},rl:{k:'rota',d:2}},bruise:{d:0}},4);if(expired.parts.ll||!expired.parts.rl||expired.bruise)throw Error('individual expiry');
  P.inj=null;calcStats(P);Math.random=rand;return {thresholds:true,accumulation:true,migration:true,expiry:true,costFourFractures:12000};}''')
 # Actual damage path: invulnerability and full shield cannot cause a fracture.
 damage=A.evaluate('''()=>{const P=G.P,r=Math.random;Math.random=()=>.02;P.ifr=2;P.inj=null;P.S.dodge=0;P.S.def=0;P.hp=P.S.maxhp;CUR_MOB={lv:P.lv+25,def:{art:[]}};
  hurtPlayer(10,{lv:P.lv+25});if(P.inj)throw Error('ifr');P.ifr=0;P.shield=1e8;hurtPlayer(10,{lv:P.lv+25});if(P.inj)throw Error('shield');
  P.shield=0;hurtPlayer(10,{lv:P.lv+25});CUR_MOB=null;Math.random=r;if(!P.inj)throw Error('damage did not injure');return {realHit:true,shieldSafe:true,invulnerabilitySafe:true};}''')
 # Real Iris dialog and treatment button, including insufficient funds and a retained double-tap callback.
 A.evaluate('''()=>{const P=G.P;P.inj=null;injApply('ll','rota');injApply('rl','rota');injApply('ra','rota');P.ills={resfriado:calDay()};P.gold=1;
  const def=G.world.npcDefs.find(x=>x.id==='medica_iris');if(!def)throw Error('Iris missing');openDialog({id:def.id,def:NPCS[def.id],atlas:npcAtlas(def.id)});}''')
 A.get_by_role('button',name='Consulta médica',exact=False).click();assert A.locator('#clCure').is_visible()
 A.evaluate('G.P.gold=1');A.locator('#clCure').click();check=A.evaluate('({gold:G.P.gold,inj:injRecords(),ills:G.P.ills,day:calDay()})');assert check['gold']==1 and len(check['inj'])==3 and 'resfriado' in check['ills'],check
 A.screenshot(path=str(out/'iris-tratamiento.png'))
 treatment=A.evaluate('''()=>{G.P.gold=20000;const price=clinicQuote(G.P).cost,fn=$('#clCure').onclick;fn();fn();if(G.P.gold!==20000-price||G.P.inj||Object.keys(G.P.ills).length)throw Error('treatment/double tap');return {price,gold:G.P.gold,saved:loadLocal().inj===null};}''');assert treatment['saved']
 # A stale quote must be recalculated before any gold is charged.
 A.evaluate("injApply('ll','rota');clinicMenu();injApply('la','rota');G.P.gold=20000;$('#clCure').click()")
 assert A.evaluate('G.P.gold===20000&&clinicQuote(G.P).cost===6000');A.locator('#clCure').click()
 # All native bodies, directions, walk frames, plus source face pixel identity and bounded caching.
 bodies=A.evaluate('''()=>{let cases=0,headPixels=0;const states=[{ll:{k:'rota'}},{rl:{k:'rota'}},{la:{k:'rota'}},{ra:{k:'rota'}},{ll:{k:'rota'},rl:{k:'rota'}},{la:{k:'rota'},ra:{k:'rota'}},{ll:{k:'rota'},rl:{k:'rota'},ra:{k:'rota'}}];
  for(const g of ['m','f'])for(let bt=0;bt<BODY_T[g].length;bt++)for(const dir of DIRS)for(const parts of states)for(let f=0;f<4;f++){
   const app=normApp({...DEF_APP,g,bt,hs:g==='f'?0:2}),L=heroLook('guerrero',app,{body:4,legs:4,feet:4},{},{}),a=injCompose(L,dir,parts,'walk',f),q=a.source,d=a.c.getContext('2d').getImageData(0,0,128,112).data;
   for(let y=0;y<q.h;y++)for(let x=0;x<q.w;x++){const i=y*q.w+x;if(q.t[i]!==5||!q.d[i])continue;const xx=x+Math.round((a.offset[0]+a.head.dx)*2),yy=y+Math.round((a.offset[1]+a.head.dy)*2),j=(yy*128+xx)*4,v=q.d[i];if(d[j]!==uR(v)||d[j+1]!==uG(v)||d[j+2]!==uB(v))throw Error('face '+g+bt+dir);headPixels++;}
   for(const joint of a.joints.arms)if(joint.injured!==!!parts[joint.limb])throw Error('arm side');for(const joint of a.joints.legs)if(joint.injured!==!!parts[joint.limb])throw Error('leg side');cases++;
  }
  const P=G.P;injApply('ll','rota');injApply('rl','rota');for(let n=0;n<150;n++)injFrame(P.atlas,DIRS[n%4],P.inj,n%2?'idle':'walk',n);if(INJ_RENDER.frames.size>96)throw Error('cache');let outfitCases=0;for(const cls of Object.keys(CLASSES))for(const dir of DIRS)for(const anim of ['idle','atk','cast']){const L=heroLook(cls,normApp({...DEF_APP,g:'f',bt:11}),{weapon:4,head:4,body:4,legs:4,feet:4},{},{});const a=injCompose(L,dir,{ll:{k:'rota'},rl:{k:'rota'},ra:{k:'rota'}},anim,1);if(!a.c||!a.joints.arms.some(x=>!x.injured))throw Error('outfit '+cls);outfitCases++;}return {bodies:22,cases,headPixels,outfitCases,cache:INJ_RENDER.frames.size};}''')
 # World renderer must reach the map canvas with the injured frame, leaving its transform untouched.
 A.evaluate('''()=>{closeModal();closePanel();G.P.anim='walk';G.P.dir='right';window.injuryWorld=0;const di=ctx.drawImage.bind(ctx);ctx.drawImage=function(im,...a){if([...INJ_RENDER.frames.values()].some(F=>F.injPose.c===im)){const m=ctx.getTransform();if(Math.abs(m.b)>.001||Math.abs(m.c)>.001)throw Error('world skew');injuryWorld++;}return di(im,...a);};}''')
 A.wait_for_function('injuryWorld>0');A.screenshot(path=str(out/'arrastre-en-juego.png'))
 # LAN: two real WebRTC data channels with native presence encoder/decoder.
 if '--no-rtc' not in sys.argv:
  A.evaluate('ICE.iceServers=[];rtcHostStart()');A.wait_for_function('rtcUI.code.length>20');offer=A.evaluate('rtcUI.code')
  B.evaluate('(code)=>{ICE.iceServers=[];return rtcJoin(code)}',offer);B.wait_for_function('rtcUI.code.length>20');answer=B.evaluate('rtcUI.code');A.evaluate('(code)=>rtcHostAccept(code)',answer)
  for pg in (A,B):
   try:pg.wait_for_function('rtcOpen()',timeout=20000)
   except Exception:
    print('RTC DEBUG',[(t.evaluate('RTC.links.map(l=>({state:l.pc.connectionState,ice:l.pc.iceConnectionState,local:l.pc.localDescription?.sdp,remote:l.pc.remoteDescription?.sdp}))')) for t in (A,B)],flush=True);raise
   pg.evaluate('closeModal();closePanel()')
  A.evaluate("injApply('ra','rota');netPresence(true)")
  B.wait_for_function("[...G.remote.values()].some(r=>r.rtc&&r.injState?.parts.ll&&r.injState?.parts.rl&&r.injState?.parts.ra)")
  A.evaluate('injCure();netPresence(true)');B.wait_for_function("[...G.remote.values()].every(r=>!r.rtc||!r.injState)")
  # Hostile PvP uses the already validated sender level and actual accepted damage; no new packet message.
  B.evaluate('PVP.on=true;G.P.ifr=0;G.P.shield=0;G.P.hp=G.P.S.maxhp;G.P.S.dodge=0;G.P.S.def=0;window.injuryRand=Math.random;Math.random=()=>.02')
  A.evaluate('PVP.on=true;G.P.lv=G.remote.values().next().value.lv+25;netPresence(true)')
  B.wait_for_timeout(250);A.evaluate("(()=>{const r=[...G.remote.values()].find(x=>x.rtc);PVP.lastHit.clear();pvpHit(r,20);})()")
  B.wait_for_function('!!G.P.inj',timeout=10000);B.evaluate('Math.random=injuryRand;PVP.on=false;injCure()');A.evaluate('PVP.on=false;rtcEnd()');B.evaluate('rtcEnd()')
 # Internet: native Photon presence producer and consumer across separate game contexts;
 # transport is stubbed so tests do not enter public servers or depend on credentials.
 for pg in (A,B):pg.evaluate("PHN.c={raiseEvent:(code,data)=>{window.injuryPacket=data},myRoomMasterActorNr:()=>1};PHN.room='injury-test';PHN.st='room';PHN.priv=false;PHN.lastSend=-999;closeModal()")
 A.evaluate("injApply('la','rota');injApply('ll','rota');netPresence(true);PHN.lastSend=-999;phnFlush()")
 packet=A.evaluate('injuryPacket');B.evaluate('(p)=>phnRecv(1,p,2)',packet)
 assert B.evaluate("G.remote.get('phn:2').injState.parts.la.k==='rota'&&!!G.remote.get('phn:2').injState.parts.ll")
 A.evaluate('injCure();netPresence(true);PHN.lastSend=-999;phnFlush()');B.evaluate('(p)=>phnRecv(1,p,2)',A.evaluate('injuryPacket'));assert B.evaluate("!G.remote.get('phn:2').injState")
 # Accepted hostile PvP packet through the internet receiver, including sender-level injury gate.
 to=B.evaluate('NET.myId');A.evaluate('(to)=>{PVP.on=true;PVP.out=[{to,d:20,s:100}];netPresence(true);PHN.lastSend=-999;phnFlush()}',to)
 B.evaluate('(packet)=>{const r=Math.random;Math.random=()=>.02;PVP.on=true;G.P.ifr=0;G.P.shield=0;G.P.hp=G.P.S.maxhp;G.P.S.dodge=0;G.P.S.def=0;try{phnRecv(1,packet,2)}finally{Math.random=r}}',A.evaluate('injuryPacket'))
 assert B.evaluate('!!G.P.inj&&G.P.hp<G.P.S.maxhp')
 B.evaluate('PVP.on=false;injCure()');A.evaluate('PVP.on=false;PVP.out=[]')
 for pg in (A,B):pg.evaluate("PHN.c=null;PHN.room=null;PHN.st='off'")
 # A deterministic display of the actual production compositor, using all limb combinations.
 frames=[]
 for f in range(4):
  data=A.evaluate('''f=>{const c=mkCanvas(1000,660),x=c.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle='#192d35';x.fillRect(0,0,1000,660);x.fillStyle='#f6e9c9';x.font='bold 23px sans-serif';x.fillText('THE BOUND 6.82 · Lesiones por extremidad',16,30);const states=[{}, {ll:{k:'rota'}},{ra:{k:'rota'}},{ll:{k:'rota'},rl:{k:'rota'}},{ll:{k:'rota'},rl:{k:'rota'},ra:{k:'rota'}}],names=['Sano','Una pierna','Un brazo','Dos piernas','Piernas + brazo'];names.forEach((n,i)=>x.fillText(n,12+i*200,70));['m','f'].forEach((g,j)=>{const L=heroLook('guerrero',normApp({...DEF_APP,g,bt:2,hs:g==='f'?0:2}),{body:4,legs:4,feet:4},{},{});L.weapon=null;L.back=null;states.forEach((parts,i)=>{const a=injCompose(L,'right',parts,'walk',f);x.fillStyle=j?'#223c46':'#203640';x.fillRect(i*200+4,88+j*280,192,264);x.drawImage(a.c,8+i*200,90+j*280,192,168);x.fillStyle='#d9e7e8';x.font='15px sans-serif';x.fillText(g==='m'?'Masculino':'Femenino',i*200+12,330+j*280);});});return c.toDataURL();}''',f)
  raw=base64.b64decode(data.split(',')[1]);frames.append(Image.open(io.BytesIO(raw)).convert('RGBA'))
  if f==1:(out/'lesiones.png').write_bytes(raw)
 frames[0].save(out/'lesiones.gif',save_all=True,append_images=frames[1:],duration=180,loop=0,disposal=2)
 assert not errors,errors
 result={**unit,**damage,**bodies,'clinic':treatment,'realWebRTC':'--no-rtc' not in sys.argv,'pvpHit':True,'photonProtocol':True,'errors':errors};(out/'resultado.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps(result,ensure_ascii=False));b.close()
