"""Touch controls, HD directions, skills, growth and save compatibility of both intermediate forms."""
from pathlib import Path
import json, os, shutil, sys
from playwright.sync_api import sync_playwright
out=Path(sys.argv[2] if len(sys.argv)>2 else 'out/transmutador677');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('THEBOUND_BROWSER') or shutil.which('google-chrome') or shutil.which('chromium'),args=['--no-sandbox','--allow-file-access-from-files'])
    page=browser.new_page(viewport={'width':1100,'height':700},has_touch=True)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda m: errors.append(m.text) if m.type=='warning' and 'hook ' in m.text else None)
    page.route('https://raw.githubusercontent.com/**/update/version.json*',lambda r:r.abort())
    page.goto(sys.argv[1]);page.locator('#tNew').click();page.locator('[data-c="transmutador"]').click()
    page.locator('#ccName').fill('Prueba formas');page.locator('#ccGo').click();page.locator('#introOk').click()
    page.wait_for_function('TM_EXTRA_SHEET.naturalWidth > 0')
    human=page.evaluate('G.P.equip.weapon.id')
    touch=page.context.new_cdp_session(page)
    for form in ['insecto','pequena']:
        page.evaluate('(form)=>{G.P.busy=0;tmToggle(G.P,form);}',form)
        page.wait_for_function('(form)=>tmFormId(G.P)===form && G.P.atlas.fw===96',arg=form)
        assert page.evaluate('TM_FORM_IDS.length===7 && new Set(TM_FORM_IDS).size===7')
        assert page.locator('#tmControls [data-tmt]').count()==4
        assert page.evaluate('G.P.equip.weapon.id')==human
        joy=page.locator('#joy').bounding_box();x=joy['x']+joy['width']/2;y=joy['y']+joy['height']/2;r=joy['width']*.3
        for direction,dx,dy in [('down',0,r),('up',0,-r),('left',-r,0),('right',r,0)]:
            page.evaluate('G.P.busy=0')
            touch.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
            touch.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+dx,'y':y+dy}]})
            page.wait_for_function('d=>G.P.dir===d && G.P.anim==="walk"',arg=direction)
            touch.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
            page.wait_for_function('d=>G.P.dir===d && G.P.anim==="idle"',arg=direction)
        # Real attack entry point used by the native ⚔ button.
        assert page.evaluate('(()=>{G.P.busy=0;G.P.atkCd=0;G.P.delay=0;basicAttack();return G.P.atkCd>0})()')
        for i in range(4):
            page.evaluate('G.P.busy=0;G.P.mp=G.P.S.maxmp;G.P.cds={}')
            page.locator(f'#tmControls [data-tmt="{i}"]').click()
            assert page.evaluate('([f,i])=>G.P.cds["tm_"+f+"_"+i]>0',[form,i])
            page.wait_for_timeout(450)
        if form=='insecto':
            assert page.evaluate('tmFlying(G.P) && G.P.atlas===tmExtraAtlas(G.P)')
            page.screenshot(path=str(out/'insecto-vuelo.png'))
            page.evaluate('removeBuff(G.P,"tm_insecto_flight")')
            page.wait_for_function('!tmFlying(G.P) && G.P.atlas===tmExtraAtlas(G.P)')
        assert page.evaluate('(f)=>serializeP(G.P).app.tmForm===f',form)
        # Full-resolution frames must be drawable and bounded for every direction and action.
        page.evaluate('''(form)=>{
          const A=tmExtraAtlas(G.P),cv=document.createElement('canvas');cv.width=720;cv.height=400;
          const c=cv.getContext('2d');c.fillStyle='#243137';c.fillRect(0,0,720,400);
          c.font='18px sans-serif';c.fillStyle='white';c.fillText(tmFormName(form),16,24);
          DIRS.forEach((d,r)=>{c.fillText(d,8,65+r*85);['idle','walk','atk'].forEach((a,i)=>
            atlasBlit(c,A,A.idx[a],DIRI[d],80+i*180,38+r*85,A.fw*1.3,A.fh*1.3));});
          window.formPreview=cv.toDataURL();
        }''',form)
        import base64
        (out/(form+'-direcciones.png')).write_bytes(base64.b64decode(page.evaluate('formPreview').split(',')[1]))
        page.evaluate('G.P.busy=0;tmToggle(G.P)')
        assert page.evaluate('!tmActive(G.P) && G.P.equip.weapon.id')==human
    # Confirm actual hits/status effects and cancellation on form change (not just cooldowns).
    for form,slot,status in [('insecto',0,'poison'),('insecto',1,'root'),('pequena',0,None),('pequena',1,'stun')]:
        page.evaluate("""([form,slot])=>{
          G.ents=G.ents.filter(e=>e.type!=='mob' && e.type!=='proj');
          const P=G.P;P.busy=0;tmToggle(P,form);P.mp=P.S.maxmp;P.cds={};P.dir='right';P.ifr=10;
          const id=Object.keys(MOBS).find(id=>MOBS[id].art);
          window.testMob=spawnMob(id,1,P.x+22,P.y,0,null,false);
          testMob.hp=testMob.maxhp=1e8;testMob.spd=0;testMob.atk=0;testMob.stun=0;testMob.root=0;
          tmAttack(P,slot);
        }""",[form,slot])
        page.wait_for_function('testMob.hp < testMob.maxhp')
        if status:
            page.wait_for_function('(key)=>testMob.hp < testMob.maxhp && testMob[key]>0',arg=status)
    page.evaluate("G.P.busy=0;tmToggle(G.P,'insecto');G.P.cds={};G.P.mp=G.P.S.maxmp;tmAttack(G.P,0);tmToggle(G.P)")
    page.wait_for_timeout(180)
    assert page.evaluate("!G.ents.some(e=>e.type==='proj' && e.art==='tmspit' && !e.remove)")
    growth=page.evaluate('''()=>{
      const rows=[];
      for(const lv of [1,100,300,500,MAXLV]) for(const form of TM_FORM_IDS){
        const P=newPlayer('Growth','transmutador',G.P.app);P.lv=lv;P.app.tmForm=form;P.tmFire=true;
        const C=CLASSES.transmutador;for(const k in C.base)P.attr[k]=Math.floor(C.base[k]+C.grow[k]*(lv-1));P.attr[C.main]+=3*(lv-1);
        P.buffs=[];P.buff={};const S=calcStats(P);
        rows.push({lv,form,atk:S.atk,def:S.def,hp:S.maxhp,power:S.power,punch:Math.round(tmDamage(P,TM_FORMS[form].punch,false)),skill:Math.round(tmDamage(P,TM_FORMS[form].techs[0].m,true))});
      }return rows;
    }''')
    for form in ['insecto','pequena']:
        rows=[r for r in growth if r['form']==form]
        assert all(b['punch']>a['punch'] and b['skill']>a['skill'] for a,b in zip(rows,rows[1:]))
    page.evaluate('GSIS_SEL="tm677";guiaSis();closeModal()')
    assert not errors,errors
    (out/'growth.json').write_text(json.dumps(growth,indent=2))
    print('PASS: touch joystick in four directions, native basic attack, 8 skill controls, flight/revert, HD atlas, saved choice and monotonic damage growth; no runtime/hook errors')
    browser.close()
