"""Exercise Alabasta's naval landing, replay, unique crew, combat, loot and cinematics."""
import base64
import os
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

out = Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.getenv('THEBOUND_CHROME', '/usr/bin/google-chrome'))
    page = browser.new_page(viewport={'width': 1100, 'height': 720})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('console', lambda msg: errors.append(msg.text) if msg.type == 'warning' and 'hook ' in msg.text else None)
    page.goto(sys.argv[1])
    page.locator('#tNew').click()
    page.locator('#ccName').fill('Ventisca')
    page.locator('#ccGo').click()
    page.locator('#introOk').click()
    page.wait_for_function("Object.keys(AL_ART.poses).length === 6")
    page.wait_for_function("Object.keys(AL_CREW_IMAGES).length === 6 && Object.keys(AL_CREW_ATTACK_IMAGES).length === 6")
    page.evaluate("openPanel('map')")
    page.locator('#mwGrp').click()
    for _ in range(page.evaluate("mapGrpList(1).length")):
        if page.locator('#wm').count() and page.locator('.mwt b').inner_text() == 'Grand Line':
            break
        page.locator('#mwNext').click()
    assert page.locator('.mwt b').inner_text() == 'Grand Line'
    assert page.locator('#mwList').get_by_text('Isla Drum', exact=True).is_visible()
    assert page.locator('#mwList').get_by_text('Alabasta · Nanohana', exact=True).is_visible()
    assert page.evaluate("""() => {
      const M=G.maps[GL_ID],canvas=document.getElementById('wm');
      const color=([x,y])=>Array.from(canvas.getContext('2d').getImageData(
         Math.floor(x*canvas.width/M.w),Math.floor(y*canvas.height/M.h),1,1).data).join(',');
      const sea=color([600,320]);
      return G.P.map!==GL_ID&&M.drum&&M.alabasta
        &&M.ter[M.I(454,445)]===T.SNOW&&M.ter[M.I(864,355)]===T.SAND
        &&color([454,445])!==sea&&color([864,355])!==sea;
    }""")
    page.screenshot(path=str(out / 'mapa-grand-line.png'))
    page.locator('#mwList').get_by_text('Isla Drum', exact=True).click()
    assert page.evaluate("G.P.wp?.m===GL_ID&&G.P.wp.x===DRUM_MOOR[0]&&G.P.wp.y===DRUM_MOOR[1]")
    print('PASS: cold Grand Line map, visible Drum and Alabasta, waypoint to Drum')
    page.evaluate("""() => {
      window.alCheck=(condition,msg)=>{if(!condition)throw Error(msg);};
      const P=G.P,M=makeGrandLine(),[x,y]=dawnPx(AL_MOOR);
      alCheck(M.alabasta&&M.drum&&dawnSurface(M,x,y,18),'Grand Line includes old and new islands');
      P.lv=669;P.dawnCrewJoined=1;P.syrupUsopp=1;P.baratieSanji=1;P.drumChopper=true;P.drumRuns=1;
      P.dawnCrewAshore=1|2|32;P.dawnHelm=dawnHelm('skiff',{x,y});
      setMap(M,x,y,'up');[P.x,P.y]=[x,y];alCheck(alDock()==='al_lock','dock level check');
      P.lv=670;calcStats(P);P.hp=P.S.maxhp;P.ifr=100000;alCheck(alDock()==='al_land','dock unlock');
    }""")
    page.screenshot(path=str(out / 'nanohana.png'))
    page.evaluate("XACT.al_land[2]()")
    page.wait_for_function("alFoot()&&!G.fading")
    page.evaluate("""() => {
      const P=G.P,M=G.map,visit=new Set(),q=[AL_PIER];
      for(let i=0;i<q.length;i++){
        const [x,y]=q[i],key=M.I(x,y);
        if(visit.has(key)||!alInside(x,y)||blockedFor(M,x,y,P.L))continue;
        visit.add(key);q.push([x-1,y],[x+1,y],[x,y-1],[x,y+1]);
      }
      for(const [id,,,,[x,y]] of AL_FIGHTS){
        alCheck([-2,-1,0,1,2].some(dx=>[-2,-1,0,1,2].some(dy=>visit.has(M.I(x+dx,y+dy)))),'connected boss arena '+id);
      }
      const save=serializeP(P);
      alCheck(selvaRestoreStay({...P,rmaStay:save.rmaStay}).map===M,'on-foot save restores');
      window.alOld=crewPowerInfo(P).bonus;
      const vivi=G.ents.find(e=>e.id==='alabasta_vivi');alCheck(vivi,'Vivi native NPC');
      openDialog(vivi);
    }""")
    page.locator('#dmsg').click()
    page.screenshot(path=str(out / 'vivi-dialogo.png'))
    page.locator('#dopts').get_by_text('Ayudar a Vivi').click()

    def scene(name, advance=True):
        page.wait_for_function("CINE.on")
        page.evaluate("CINE.t=2")
        page.wait_for_timeout(140)
        page.locator('#cineC').screenshot(path=str(out / (name + '.png')))
        if advance:
            page.locator('#cineX').click()

    scene('llegada')
    for stage, name in enumerate(['duelo', 'mr4', 'merry', 'bon', 'double', 'mr1', 'agua', 'final']):
        page.evaluate("""stage => {
          const P=G.P,run=AL_RUN.active;
          closeModal();closePanel();closeDialog();
          alCheck(run.stage===stage&&run.at,'route objective '+stage);
          [P.x,P.y]=run.at;P.ifr=100000;updateCamera(0,true);
        }""", stage)
        try:
            page.wait_for_function("() => {if(!document.getElementById('modal').hidden&&!CINE.on)closeModal();return AL_RUN.active?.boss;}", timeout=12000)
        except Exception:
            print(page.evaluate("({stage:AL_RUN.active?.stage,at:AL_RUN.active?.at,paused:G.paused,cine:CINE.on,dead:G.P.dead,x:G.P.x,y:G.P.y,els:['modal','panel','dialog'].map(id=>[id,document.getElementById(id).hidden])})"),errors)
            raise
        page.evaluate("""() => {
          const p=G.P,m=AL_RUN.active.boss;
          const unique=G.ents.filter(e=>e.id===AL_LUF&&!e.remove);
          alCheck(unique.length===1,'one Luffy on the map');
          const suit=npcAtlas(AL_LUF),original=shellsCastAtlas('luffy');
          alCheck(suit.fw===original.fw&&suit.fh===original.fh&&suit.ax===original.ax&&suit.ay===original.ay,'original structure');
          m.stun=100;
          G.fx=[];
          bossMove(m,m.def.moves[0]);
          alCheck(G.fx.some(f=>f.type==='tele'&&f.cb),'visible boss pattern');
          for(const f of [...G.fx])if(f.type==='tele'&&f.cb)f.cb(f);
          for(const e of G.ents)e.chat=null;
        }""")
        page.screenshot(path=str(out / (name+'.png')))
        page.evaluate("""stage => {
          const p=G.P,m=AL_RUN.active.boss;
          if(!stage){p.hp=0;playerDie();alCheck(!p.dead&&CINE.on,'first duel defeat enters the story without resetting the hero');return;}
          const loot=AL_LOOT[m.mid];
          for(const row of loot)(p.alabastaPity??={})[row.id]=row.pity-1;
          hitMob(m,1e12,{});
          alCheck(loot.every(({id})=>drOwned(p,id)),'loot guarantee '+stage);
        }""", stage)
        if stage == 0:
            scene('derrota', False)
            page.evaluate("CINE.t=15;cineNext()")
            scene('rescate')
            page.evaluate("alCheck(G.P.hp>=G.P.S.maxhp*.74,'scripted recovery')")
        elif stage in (2, 6, 7):
            scene({2:'plaza',6:'revancha',7:'lluvia'}[stage])
    page.evaluate("""() => {
      const p=G.P,bonus=crewPowerInfo(p).bonus;
      alCheck(p.alabastaRuns===1&&bonus>alOld,'new first-clear bonus stacks with Drum');
      p.alabastaRuns++;
      alCheck(crewPowerInfo(p).bonus===bonus,'repeat does not increase bonus');
      alCheck(Object.keys(CLASSES).every(cls=>ITEMS['al_weapon_'+cls]),'all classes receive a weapon');
      alCheck(p.lv>=680&&!canEquip('al_56_body')&&itemSources('al_56_body')[0][0].includes('Crocodile'),'Crocodile reward is equippable after the first clear');
      const clearLevel=p.lv;
      p.lv=679;
      alCheck(Boolean(canEquip('al_56_body')),'level 680 armor cannot be equipped at 679');
      p.lv=clearLevel;
      const all=[...fitCheck(':55').issues,...fitCheck(':56').issues,...fitCheck('c_al_').issues];
      alCheck(!all.some(i=>!i.base),'armor and cosmetic body fit '+JSON.stringify(all.slice(0,1)));
      const boat=p.dawnBoat;
      for(const id of AL_CREW_PALETTES.keys()){
       p.dawnBoat=null;const base=npcAtlas(id);
       p.dawnBoat=boat;const outfit=npcAtlas(id);
       alCheck(base!==outfit&&base.fw===outfit.fw&&base.fh===outfit.fh,'native pose dimensions '+id);
       const pixels=img=>{const c=mkCanvas(img.width,img.height),g=c.getContext('2d');g.drawImage(img,0,0);return g.getImageData(0,0,c.width,c.height).data;};
       const from=pixels(base.img),to=pixels(outfit.img);
       const generated=AL_CREW_KEYS.has(id);
       alCheck(Boolean(outfit.alCrewGenerated)===generated&&base.ax===outfit.ax&&base.ay===outfit.ay,'costume anchor and art '+id);
       let changed=0;
       for(let i=0;i<from.length;i+=4){
        if(!generated)alCheck(from[i+3]===to[i+3],'original sprite silhouette '+id);
        if(from[i]!==to[i]||from[i+1]!==to[i+1]||from[i+2]!==to[i+2])changed++;
       }
       alCheck(changed>8,'outfit colors applied '+id);
      }
      alLootGuide();
    }""")
    page.screenshot(path=str(out / 'botin.png'))
    sheet = page.evaluate("""() => {
     closeModal();
     const canvas=mkCanvas(720,704),g=canvas.getContext('2d'),cols=['down','up','left','right'];
     g.fillStyle='#283346';g.fillRect(0,0,720,704);g.imageSmoothingEnabled=false;g.font='15px sans-serif';
     g.fillStyle='#f3e4c9';
     ['Frente','Espalda','Izquierda','Derecha'].forEach((name,i)=>g.fillText(name,140+i*143,23));
     const rows=[...AL_CREW_PALETTES.keys(),'alabasta_vivi','croc'];
     rows.forEach((id,i)=>{
      const a=NPCS[id]?npcAtlas(id):alAtlas(id);
      g.fillText(NPCS[id]?.n||'Crocodile',11,68+i*73);
      cols.forEach((d,j)=>atlasBlit(g,a,a.idx.idle,DIRI[d],120+j*143,30+i*73,90,72));
     });
     return canvas.toDataURL().split(',')[1];
    }""")
    (out / 'personajes.png').write_bytes(base64.b64decode(sheet))
    pieces = page.evaluate("""() => {
      const c=mkCanvas(770,433),g=c.getContext('2d');
      g.fillStyle='#283346';g.fillRect(0,0,770,433);
      g.font='15px sans-serif';g.fillStyle='#fcdfad';g.imageSmoothingEnabled=false;
      const rows=[[55,'m'],[55,'f'],[56,'m'],[56,'f']];
      for(const [i,[tier,gender]] of rows.entries()){
       const app=normApp({...DEF_APP,g:gender}),gear={head:tier,body:tier,legs:tier,feet:tier,weapon:1};
       const a=buildHeroAtlas(heroLook('guerrero',app,gear,{},{}));
       g.fillText(AL_GEAR[tier].name+' · '+(gender==='m'?'M':'F'),14,68+i*101);
       for(const [j,dir] of ['down','up','left','right'].entries())atlasBlit(g,a,a.idx.idle,DIRI[dir],232+j*118,19+i*101,91,91);
      }
      return c.toDataURL().split(',')[1];
    }""")
    (out / 'armaduras.png').write_bytes(base64.b64decode(pieces))
    assert not errors, errors
    print('PASS: docking, connected terrain, all stages, scripted recovery, no duplicates, loot and fits')
    animated = page.evaluate("""() => {
      const dirs=['down','up','left','right'];
      const names=[['croc','Crocodile'],['one','Mr. 1'],['bon','Bon Clay'],['double','Doublefinger'],['four','Mr. 4'],
       ['merry','Merry Christmas'],['robin','Robin']];
      const c=mkCanvas(1020,830),g=c.getContext('2d');
      g.fillStyle='#222e47';g.fillRect(0,0,c.width,c.height);
      g.fillStyle='#f5dbc0';g.font='17px sans-serif';g.imageSmoothingEnabled=false;
      ['Frente','Espalda','Izquierda','Derecha'].forEach((n,i)=>g.fillText(n,167+212*i,26));
      for(const [r,[id,label]] of names.entries()){
       const A=alAtlas(id),sz=A.fw*2;
       alCheck(A.hd&&A.hd.width===A.img.width*2,'HD source for '+id);
       alCheck(id==='robin'||A.alAuthored,'generated attack and walk frames for '+id);
       const hx=A.hd.getContext('2d'),sample=(col,row)=>hx.getImageData(col*sz,row*sz,sz,sz).data;
       const different=(a,b)=>a.some((v,i)=>v!==b[i]);
       g.fillStyle='#f9dca9';g.fillText(label,12,93+r*112);
       for(const [i,dir] of dirs.entries()){
        const row=DIRI[dir],walk1=sample(A.idx.walk,row),walk2=sample(A.idx.walk+2,row);
        const attack=sample(A.idx.atk+2,row);
        alCheck(different(walk1,walk2)&&different(attack,sample(A.idx.idle,row)),'four directional frames '+id+'/'+dir);
        for(const col of [A.idx.walk,A.idx.walk+2,A.idx.atk+2]){
         const f=sample(col,row);
         for(let q=0;q<sz;q++)alCheck(!f[q*4+3]&&!f[(q*sz)*4+3]&&!f[(q*sz+sz-1)*4+3]&&!f[((sz-1)*sz+q)*4+3],
          'unexpected sprite clipping '+id+'/'+dir);
        }
        g.drawImage(A.hd,A.idx.walk*sz,row*sz,sz,sz,126+i*212,37+r*112,91,91);
        g.drawImage(A.hd,(A.idx.atk+2)*sz,row*sz,sz,sz,225+i*212,37+r*112,91,91);
       }
      }
      return c.toDataURL().split(',')[1];
    }""")
    (out / 'animaciones-hd.png').write_bytes(base64.b64decode(animated))
    page.evaluate("""() => {
      const p=G.P;
      p.alabastaRuns=1;p.dawnCrewAshore=64;
      const npc=G.ents.find(e=>e.id===AL_ROBIN&&!e.remove);
      alCheck(npc,'Robin is at the tomb before recruitment');
      [p.x,p.y]=[npc.x+9,npc.y+15];updateCamera(0,true);openDialog(npc);
    }""")
    page.locator('#dopts').get_by_text('Invitar a Robin al Merry').click()
    page.wait_for_function("G.ents.some(e=>e.id===AL_ROBIN&&e.dawnCrew&&!e.remove)")
    page.evaluate("""() => {
      const p=G.P,e=G.ents.find(e=>e.id===AL_ROBIN&&!e.remove&&e.dawnCrew),M=G.map;
      alCheck(p.alabastaRobin&&serializeP(p).alabastaRobin&&(dawnCrewAvailable(p)&64),'Robin saved and selectable');
      alCheck(G.ents.filter(e=>e.id===AL_ROBIN&&!e.remove).length===1,'Robin is not duplicated');
      alCheck(DR_RUN.active===null&&AL_RUN.active===null,'recruitment keeps the route complete');
      const b=spawnMob(AL_ENEMY('croc3'),680,p.x+42,p.y,0,null,true);b.stun=100;b.state='fight';
      p.target=b;p.dawnCrewTactics??={};p.dawnCrewTactics[AL_ROBIN]=3;e.nextAssist=0;e.crewCooldown=[];[e.x,e.y]=[p.x,p.y];
      alCheck(crewTechniqueAttack(M,e,b,[b],()=>true,1,.23),'Robin attacks through native battle AI');
      alCheck(p.shield>0&&G.fx.some(f=>f.type==='crewTechnique'&&f.mode==='flower'),'Hana Hana protection and art');
      alCheck(alGuide().some(line=>line.includes('Sombrero de Robin')&&line.includes('16%')),'new base probability listed');
    }""")
    page.screenshot(path=str(out / 'robin-hana.png'))
    page.evaluate("""() => {
      const p=G.P,M=G.map,[x,y]=dawnPx(AL_MOOR);
      p.dawnHelm=dawnHelm('skiff',{x,y});setMap(M,x,y,'up');
      dawnTalkAboard();
    }""")
    page.locator('#modal').get_by_role('button', name='Robin · Arqueóloga',exact=True).click()
    page.locator('#dopts').get_by_text('Nami y las cartas del Sandora').click()
    page.locator('#dmsg').click()
    page.screenshot(path=str(out / 'robin-merry.png'))
    assert not errors, errors
    print('PASS: HD four directions, Robin recruitment and techniques, new pity items and Merry dialogue')
    page.wait_for_function("AL_FRUIT_VFX.hana&&AL_FRUIT_VFX.sand")
    page.evaluate("""() => {
      closeDialog();closeModal();closePanel();
      const p=G.P,M=G.map;
      p.dawnHelm=null;p.dawnBoat={alabasta:true};p.fruit='suna';p.ifr=0;p.shield=0;p.hp=p.S.maxhp;G.paused=false;
      const oldRandom=Math.random,hp=p.hp,source={dfPhysical:true,lv:670},oldDodge=p.S.dodge;
      p.S.dodge=0;
      try{
       Math.random=()=>.19;hurtPlayer(1000,source);
       alCheck(p.hp===hp&&G.fx.some(f=>f.id==='suna_girasole'),'Logia dodges eligible physical hit below 20%');
       Math.random=()=>.20;hurtPlayer(1000,source);
       alCheck(p.hp<hp,'exact 20% boundary');
       for(const flag of ['pvp','haki','burn','sand']){
        alCheck(!alSunaLogia(p,{...source,[flag]:true}),'Logia excludes '+flag);
       }
      }finally{Math.random=oldRandom;p.S.dodge=oldDodge;}
      const ids=DFS.suna;
      alCheck(ids.length===4&&ids.every(id=>df683Power(p,id,10)>df683Power(p,id,1)), 'all four techniques scale with rank');
      const st={...p,S:{...p.S,atk:p.S.atk*1.2}};
      alCheck(ids.every(id=>df683Power(st,id,10)>df683Power(p,id,10)),'equipped attack scales all four techniques');
      p.fruit=null;p.hp=hp;p.ifr=100000;
      const b=spawnMob(AL_ENEMY('croc3'),680,p.x+50,p.y,0,null,true);
      const run=AL_RUN.active={map:M,owner:p,boss:b,stage:7};
      for(const [i,move] of AL_SAND_MOVES.entries()){
       G.fx=[];bossMove(b,move);
       const tele=G.fx.filter(f=>f.type==='tele'&&f.cb);
       alCheck(tele.length===(i===1?2:1)&&tele[0].shape===(i===0?'line':'circle'),'native sand warning '+move);
       alCheck(G.fx.some(f=>f.id===['suna_spada','suna_sables','suna_girasole'][i]),'sand effect '+move);
      }
      alEnd(run);
      alCheck(AL_SOURCES.get('df683_suna').pity===10,'Crocodile fruit pity');
      const [x,y]=dawnPx(AL_MOOR);p.dawnHelm=dawnHelm('skiff',{x,y});setMap(M,x,y,'up');
      dawnTalkAboard();
    }""")
    page.locator('#modal').get_by_role('button', name='Luffy · Capitán',exact=True).click()
    page.locator('#dopts').get_by_text('Armario · Alabasta').click()
    page.locator('#dopts').get_by_text('Traje de Alabasta').click()
    page.evaluate("""() => {
      const p=G.P;
      alCheck(alCrewWear(p,AL_LUF)==='desert'&&serializeP(p).alabastaCrewWear[AL_LUF]==='desert','saved wardrobe at sea');
      for(const [id,skills] of Object.entries(CREW_TECHNIQUES).filter(([id])=>AL_CREW_PALETTES.has(id))){
       for(const wear of ['normal','desert']){
        p.alabastaCrewWear[id]=wear;
        const a=npcAtlas(id),g=mkCanvas(a.fw*4,a.fh*4).getContext('2d');
        const art=AL_CREW_ATTACK_IMAGES[AL_CREW_KEYS.get(id)];
        alCheck(art.width===4*AL_CREW_SRC_W&&art.height===skills.length*AL_CREW_SRC_H,'one sheet row per technique '+id);
        alCheck(a.idx.walk!=null&&a.idx.atk!=null,'directional native animation for '+id+'/'+wear);
        for(const [row,dir] of ['down','up','left','right'].entries())for(let k=0;k<skills.length;k++){
         const e={id,dir,x:360,y:280,atlas:a,alOutfit:wear==='desert',anim:'atk',dawnCrew:true,crewPose:{index:k,start:G.t-.32,end:G.t+.32}};
         alCheck(alCrewAttackFrame(e,0,0)===(wear==='desert'),'draw correct technique for equipped outfit '+id+'/'+dir+'/'+k);
         const act=alCrewAction(e);
         alCheck(act&&[act.x,act.y,act.sx,act.sy].every(Number.isFinite),'each technique pose '+id+'/'+dir+'/'+k);
         atlasBlit(g,a,a.idx.atk+k%4,DIRI[dir],0,row*a.fh,a.fw,a.fh);
        }
       }
      }
    }""")
    print('PASS: Alabasta wardrobe, all crew technique poses, Crocodile patterns, Suna scaling and Logia threshold')
    assert not errors, errors
