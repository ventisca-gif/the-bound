"""Native inventory, slots, world VFX, damage, discoveries and multiplayer fruit regression."""
import base64,io,json,os,shutil,sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
out=Path(sys.argv[2] if len(sys.argv)>2 else 'tools/dev/muestras/fruits683');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('THEBOUND_CHROME') or shutil.which('google-chrome') or '/tmp/chromium',args=['--allow-file-access-from-files','--autoplay-policy=no-user-gesture-required','--disable-features=WebRtcHideLocalIpsWithMdns','--allow-loopback-in-peer-connection','--force-webrtc-ip-handling-policy=default_public_and_private_interfaces'])
 pages=[];errors=[]
 for i in range(2):
  pg=b.new_context(viewport={'width':1100,'height':720},has_touch=True).new_page();pg.on('pageerror',lambda e:errors.append(str(e)));pg.on('console',lambda m:errors.append(m.text) if m.type=='warning' and ('hook ' in m.text or 'df cast' in m.text or 'df skills' in m.text) else None)
  pg.route('https://raw.githubusercontent.com/**/update/version.json*',lambda r:r.abort());pg.goto(sys.argv[1]);pg.locator('#tNew').click();pg.locator('#ccName').fill('Frutas '+str(i));pg.locator('#ccGo').click();pg.locator('#introOk').click();pages.append(pg)
 A,B=pages
 A.wait_for_function("typeof DF683_ART!=='undefined'?Object.values(DF683_ART).every(im=>im.naturalWidth===1254):typeof df684Frame==='function'")
 A.evaluate('''()=>{window.ensure=(ok,msg)=>{if(!ok)throw Error(msg)};G.P.lv=590;calcStats(G.P);G.P.ifr=1e6;G.ents=G.ents.filter(e=>e.type!=='mob');window.fruitDraws=[];const paint=ctx.drawImage.bind(ctx);ctx.drawImage=function(im,...a){const entry=typeof DF684_CACHE!=='undefined'?[...DF684_CACHE].find(([key,value])=>value===im):null,desc=entry&&DF683_IDS[entry[0].split(':')[0]],kind=desc?.kind||(typeof DF683_ART!=='undefined'&&DF683_KEYS.find(k=>DF683_ART[k]===im));if(kind&&ctx.globalAlpha>0)fruitDraws.push({kind,row:desc?.row??Math.round(a[1]/(im.naturalHeight/4)),frame:desc?+entry[0].split(':')[1]:Math.round(a[0]/(im.naturalWidth/4)),alpha:ctx.globalAlpha});return paint(im,...a)};}''')
 report=[]
 for kind in ['hie','goro','suna','nikyu','ito']:
  A.evaluate('''kind=>{closeModal();closePanel();G.P.fruit=null;dfClearNewEffects(G.P);dfSyncSkills();G.P.slots=[null,null,null,null];giveItem(DF683[kind].item,1);useItem(G.P.inv.findIndex(x=>x.id===DF683[kind].item));}''',kind)
  A.get_by_role('button',name='Comérmela',exact=False).click()
  assert A.evaluate('k=>G.P.fruit===k&&DFS[k].every(id=>G.P.skills[id]===10)&&!countItem(DF683[k].item)',kind)
  # Real equipment controls from the skill tree, followed by touch on the native four skill buttons.
  A.evaluate("closeModal();openPanel('skills')")
  for slot in range(4):
   sid=A.evaluate('([k,s])=>DFS[k][s]',[kind,slot]);A.locator(f'[data-dfq="{sid}:{slot}"]').click()
  A.evaluate('closePanel();closeModal()')
  for slot in range(4):
   A.evaluate('G.P.busy=0;G.P.mp=G.P.S.maxmp;G.P.cds={};G.P.dir="right";G.fx=[];fruitDraws=[]')
   A.locator(f'.sk[data-s="{slot}"]').tap()
   A.wait_for_function('([k,row])=>fruitDraws.some(d=>d.kind===k&&d.row===row)',arg=[kind,slot],timeout=7000)
   assert A.evaluate('s=>G.P.cds[G.P.slots[s]]>0',slot)
   A.screenshot(path=str(out/f'{kind}-{slot}-juego.png'))
   report.append({'kind':kind,'slot':slot,'worldDraws':A.evaluate('fruitDraws.length')})
  # One-fruit rule keeps the second item; neither confirmation nor repeated item use consumes it.
  A.evaluate('''()=>{giveItem('df683_hie',1);const n=countItem('df683_hie');useItem(G.P.inv.findIndex(x=>x.id==='df683_hie'));ensure(countItem('df683_hie')===n,'second fruit consumed');closeModal();}''')
 A.evaluate('''()=>{closeModal();closePanel();G.P.fruit='goro';dfSyncSkills();G.P.slots=DFS.goro.slice();G.P.busy=0;G.P.acts=[];G.P.cds={};G.P.mp=0;G.fx=[];useSkill(0);ensure(!G.fx.length&&!G.P.cds.goro_sango,'mana');G.P.mp=999;G.P.cds.goro_sango=8;useSkill(0);ensure(!G.fx.length&&G.P.mp===999,'cooldown');G.P.cds={};G.P.dawnHelm=1;useSkill(0);ensure(!G.fx.length&&G.P.mp===999,'boat');G.P.dawnHelm=0;const m=G.map;G.map={...m,id:'nerea'};useSkill(0);ensure(!G.fx.length&&G.P.mp===999,'water');G.map=m;G.P.fruit='hie';useSkill(0);ensure(!G.fx.length&&G.P.mp===999,'ownership');G.P.fruit='goro';}''')
 # Deterministic hit recording at the engine boundary: delayed hit counts, control and boss immunity.
 damage=A.evaluate('''()=>{const P=G.P,M=G.map,oldHit=hitMob,oldBlocked=blockedFor,oldEnts=G.ents;let results=[];blockedFor=()=>false;
  try{for(const kind of DF683_KEYS)for(const id of DFS[kind]){P.fruit=kind;dfSyncSkills();P.acts=[];P.busy=0;const m={type:'mob',map:M.id,L:P.L,x:P.x+25,y:P.y,rad:6},boss={...m,boss:true};G.ents=[m,boss];let hits=[],bossHits=[];hitMob=(e,d,s)=>{(e.boss?bossHits:hits).push({d,s})};df683Cast(id);const pending=[...P.acts];P.acts=[];pending.forEach(a=>a.fn());ensure(hits.length===DF683_IDS[id].hits,'hits '+id+' '+hits.length);ensure(bossHits.length===hits.length,'boss damage '+id);ensure(bossHits.every(h=>!Object.keys(h.s||{}).length),'boss control '+id);ensure(hits.every(h=>h.d===df683Power(P,id)),'damage '+id);results.push({id,hits:hits.length,damage:hits[0].d});}
   P.fruit='goro';P.acts=[];G.ents=[{type:'mob',map:M.id,L:P.L,x:P.x+25,y:P.y}];let hits=0;hitMob=()=>hits++;df683Cast('goro_raigo');P.fruit='hie';P.acts.forEach(a=>a.fn());ensure(hits===0,'changed fruit delayed hit');P.fruit='goro';P.acts=[];df683Cast('goro_raigo');P.dead=true;P.acts.forEach(a=>a.fn());ensure(hits===0,'dead delayed hit');P.dead=false;P.acts=[];df683Cast('goro_raigo');G.map={...M};P.acts.forEach(a=>a.fn());ensure(hits===0,'map delayed hit');G.map=M;
   blockedFor=(_,x)=>x>=(P.x>>4)+3;ensure(df683Line(M,P.x,P.y,0,180)<64,'wall stop');
  }finally{hitMob=oldHit;blockedFor=oldBlocked;G.ents=oldEnts;G.map=M;P.acts=[];P.dead=false;}
  return results;}''')
 scaling=A.evaluate('''()=>{const P=G.P,old={...P.S},lv=P.lv;let rows=[];for(const level of [500,550,590,700]){P.lv=level;P.S.atk=1000;P.S.skillP=20;const e=SK.goro_sango.eff,expected=1000*(e.m+e.mr*(dfRank()-1))*1.2;ensure(Math.abs(df683Power(P,'goro_sango')-expected)<1e-7,'rank formula');rows.push({level,rank:dfRank(),damage:expected});}const base=df683Power(P,'goro_sango');P.S.atk*=2;ensure(df683Power(P,'goro_sango')===base*2,'equipment/form attack');P.S.def=1e8;P.S.power=1e9;ensure(df683Power(P,'goro_sango')===base*2,'double-count power');P.S=old;P.lv=lv;return rows;}''')
 guard=A.evaluate('''()=>{const P=G.P;P.fruit='nikyu';dfSyncSkills();df683Cast('nikyu_guardia');const cap=P.df683GuardHP;ensure(cap===Math.round(P.S.maxhp*.15),'guard cap');ensure(dfNewAbsorb(P,{pvp:true},10)===10&&P.df683GuardHP===cap,'guard pvp');ensure(dfNewAbsorb(P,{},cap+20)===20&&!P.df683GuardHP,'guard consumption');df683Cast('nikyu_guardia');dfClearNewEffects(P);ensure(!P.df683GuardHP&&!G.fx.some(f=>f.type==='df683'&&!f.net),'guard cleanup');return {cap,seconds:5,pvpPierces:true};}''')
 # Existing upgrades, class evolution, SR mixing and transformed Transmutador use the same total stats.
 synergy=A.evaluate('''()=>{const P=G.P,eq=structuredClone(P.equip),evo=P.evo,cls=P.cls,sr=P.sr,slots=P.slots.slice();P.fruit='goro';dfSyncSkills();const weapon=Object.values(ITEMS).filter(i=>i.cls===P.cls&&i.slot==='weapon'&&i.lv<=P.lv).sort((a,b)=>b.atk-a.atk)[0];ensure(weapon,'weapon');P.equip.weapon={id:weapon.id,up:0};calcStats(P);const a=df683Power(P,'goro_sango');P.equip.weapon.up=10;calcStats(P);const upgraded=df683Power(P,'goro_sango');ensure(upgraded>a,'upgrade synergy');P.cls='invocador';P.evo=null;calcStats(P);const unawakened=df683Power(P,'goro_sango');P.evo='invocador';calcStats(P);ensure(df683Power(P,'goro_sango')>unawakened,'evolution synergy');P.evo=null;P.cls='transmutador';P.busy=0;P.slots=DFS.goro.slice();P.mp=P.S.maxmp;calcStats(P);const human=df683Power(P,'goro_sango');tmToggle(P,'insecto');ensure(tmActive(P)&&df683Power(P,'goro_sango')>human,'TM stats');P.busy=0;P.cds={};P.mp=P.S.maxmp;G.fx=[];useSkill(0);ensure(G.fx.some(f=>f.id==='goro_sango'),'TM fruit slot intercepted');tmToggle(P);P.cls=cls;P.evo=evo;P.equip=eq;P.sr=Object.keys(SRSK)[0];P.srF=true;P.srSlots=DFS.goro.slice();P.srFruitPair=0;dfFormApply(P);ensure(P.slots.slice(0,2).every(id=>SRSK[P.sr].includes(id))&&P.slots.slice(2).every(id=>DFS.goro.includes(id)),'SR 2+2');const first=P.slots.slice(2);dfFormNext();ensure(P.slots.slice(2).every(id=>!first.includes(id)),'SR pair');P.srF=false;P.sr=sr;P.slots=slots;P.acts=[];calcStats(P);return {upgrade:a,upgraded,evolution:true,transmutador:true,srMix:true};}''')
 # Discovery and pickup use the actual Dawn map and its existing shared spawn slot.
 discovery=A.evaluate('''()=>{const P=G.P,oldMap=G.map,old={map:P.map,x:P.x,y:P.y},M=makeDawn();ensure(M,'Dawn');G.map=M;P.map='dawn';P.dawnHelm=0;P.dfKey=1;let rows=[];try{for(const kind of DF683_KEYS){const F=dfNewDiscovery(P,M,kind,()=>.4);ensure(F,'discovery '+kind);const cell=M.ter[M.I(F.x>>4,F.y>>4)];ensure(!WATERY[cell]&&!SOLID_T[cell]&&cell!==T.DEEP,'dry land');DF_SPAWN.f=F;dfAnnouncement(F);const before=countItem(DF683[kind].item);P.x=F.x;P.y=F.y;ensure(interactTarget()?.o?.xact==='df_pick','pickup target');XACT.df_pick[2]();ensure(!DF_SPAWN.f&&countItem(DF683[kind].item)===before+1,'pickup '+kind);rows.push({kind,island:F.island});}const icons=[];for(const k of DF683_KEYS){const icon=genIcon([DF683[k].item]);ensure(icon.d.some(v=>uA(v)>0),'item icon');icons.push([...icon.d].join(','));for(const id of DFS[k])ensure(genIcon(SK[id].icon).d.some(v=>uA(v)>0),'skill icon');}ensure(new Set(icons).size===5,'unique map icons');ensure(Object.keys(DFR).length===12&&dfrOf('df683_doru')==='doru','catalog preserves old and new fruits');}finally{G.map=oldMap;Object.assign(P,old);DF_SPAWN.f=null;}return rows;}''')
 # Shanks uses the real confirmation, retains the permit, and clears fruit techniques/guards.
 A.evaluate("G.P.fruit='nikyu';dfSyncSkills();G.P.slots=DFS.nikyu.slice();G.P.bossKills[SH_BOSS]=1;df683Cast('nikyu_guardia');dfConfirmRemove(G.P)")
 A.get_by_role('button',name='Sí, quítamela',exact=False).click()
 assert A.evaluate("!G.P.fruit&&!G.P.df683GuardHP&&G.P.dfKey&&!DFS.nikyu.some(id=>G.P.skills[id]||G.P.slots.includes(id))")
 # Save uses the old schema; techniques recalculate from level, without a new currency/progression system.
 A.evaluate("G.P.fruit='ito';dfSyncSkills();G.P.slots=DFS.ito.slice();markDirty(true);saveGame()")
 assert A.evaluate("loadLocal().fruit==='ito'")
 A.reload();A.locator('#tslots [data-slot]').first.click();A.wait_for_function("G.P?.fruit==='ito'&&DFS.ito.every(id=>G.P.skills[id]===10)")
 # Unknown/cross-map animation events are ignored; bounded remote VFX never deal damage.
 wire=A.evaluate('''()=>{const M=G.map,P=G.P,r={map:M.id,x:P.x,y:P.y,df683:'goro'},hp=P.hp,ents=G.ents.map(e=>e.hp);G.fx=[];for(const id of ['constructor','__proto__','missing'])nfxPlay(r,{k:'df683',m:M.id,id});nfxPlay(r,{k:'df683',m:'other',id:'goro_raigo'});if(G.fx.length)throw Error('invalid event');nfxPlay(r,{k:'df683',m:M.id,id:'goro_raigo',x:Infinity,y:-999,r:999,dur:999,length:999,delay:999,mode:'callback'});const f=G.fx.find(f=>f.net);if(!f||f.r!==100||f.dur!==5||f.length!==180||f.delay!==1||f.mode!=='area'||f.x>M.w*16||f.y<0||P.hp!==hp||G.ents.some((e,i)=>e.hp!==ents[i]))throw Error('wire bounds/damage');return true;}''')
 # Multiplayer: presence + transient VFX; only normal PvP packets can carry damage.
 if '--no-rtc' not in sys.argv:
  A.evaluate('ICE.iceServers=[];rtcHostStart()');A.wait_for_function('rtcUI.code.length>20');offer=A.evaluate('rtcUI.code');B.evaluate('(code)=>{ICE.iceServers=[];return rtcJoin(code)}',offer);B.wait_for_function('rtcUI.code.length>20');A.evaluate('(code)=>rtcHostAccept(code)',B.evaluate('rtcUI.code'))
  for pg in (A,B):pg.wait_for_function('rtcOpen()',timeout=20000);pg.evaluate('closeModal();closePanel()')
  A.evaluate("G.P.fruit='goro';dfSyncSkills();df683Cast('goro_raigo');netPresence(true)")
  B.wait_for_function("[...G.remote.values()].some(r=>r.rtc&&r.df683==='goro')&&G.fx.some(f=>f.type==='df683'&&f.net&&f.id==='goro_raigo')")
  for pg in (A,B):pg.evaluate('rtcEnd()')
 for pg in (A,B):pg.evaluate("PHN.c={raiseEvent:(code,data)=>{window.fruitPacket=data},myRoomMasterActorNr:()=>1};PHN.room='fruit-test';PHN.st='room';PHN.priv=false;PHN.lastSend=-999;closeModal();closePanel()")
 A.evaluate('netPresence(true);PHN.lastSend=-999;phnFlush()');B.evaluate('(p)=>phnRecv(1,p,2)',A.evaluate('fruitPacket'))
 for kind in ['hie','goro','suna','nikyu','ito']:
  A.evaluate("k=>{G.P.fruit=k;dfSyncSkills();G.P.acts=[];df683Cast(DFS[k][3]);netPresence(true);PHN.lastSend=-999;phnFlush()}",kind)
  B.evaluate('(p)=>phnRecv(1,p,2)',A.evaluate('fruitPacket'))
  assert B.evaluate("k=>G.remote.get('phn:2').df683===k&&G.fx.some(f=>f.net&&f.type==='df683'&&f.id===DFS[k][3])",kind)
 for pg in (A,B):pg.evaluate("PHN.c=null;PHN.room=null;PHN.st='off'")
 # Review sheet: actual production atlas frames, four skills per fruit, native character beneath each effect.
 frames=[]
 for frame in range(4):
  data=A.evaluate('''frame=>{const c=mkCanvas(1200,1020),x=c.getContext('2d');x.fillStyle='#172833';x.fillRect(0,0,c.width,c.height);x.fillStyle='#f3eadc';x.font='bold 23px sans-serif';x.fillText('THE BOUND · Cinco frutas, veinte técnicas',18,30);DF683_KEYS.forEach((k,col)=>{x.fillStyle=DF683[k].color;x.font='bold 20px sans-serif';x.fillText(DF683[k].n,20+col*240,65);DFS[k].forEach((id,row)=>{const px=col*240+120,py=145+row*230;x.fillStyle='#203644';x.fillRect(col*240+6,82+row*230,228,220);const L=heroLook('guerrero',normApp({...DEF_APP,g:row%2?'f':'m',bt:2}),{body:4,legs:4,feet:4},{},{});L.weapon=null;const p=new Pix(56,64);drawHero(p,L,'right','cast',frame);const cv=p.canvas();x.imageSmoothingEnabled=false;x.drawImage(cv,px-28,py+24,56,64);df683Sprite(x,id,frame,px,py,166,154);x.fillStyle='#e6eced';x.font='12px sans-serif';x.fillText(SK[id].n.split(' · ')[0],col*240+14,282+row*230,215);});});return c.toDataURL()}''',frame)
  raw=base64.b64decode(data.split(',')[1]);frames.append(Image.open(io.BytesIO(raw)).convert('RGBA'))
  if frame==2:(out/'cinco-frutas.png').write_bytes(raw)
 frames[0].save(out/'cinco-frutas.gif',save_all=True,append_images=frames[1:],duration=180,loop=0,disposal=2)
 assert not errors,errors
 result={'worldSkills':report,'damage':damage,'scaling':scaling,'guard':guard,'synergy':synergy,'discovery':discovery,'realWebRTC':'--no-rtc' not in sys.argv,'photonProtocol':True,'wireValidation':wire,'errors':errors};(out/'resultado.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps(result,ensure_ascii=False));b.close()
