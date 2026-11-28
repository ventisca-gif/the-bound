"""Tap actual skill buttons and require generated sprites to reach the world canvas."""
from pathlib import Path
import json,sys
from playwright.sync_api import sync_playwright
out=Path(sys.argv[2] if len(sys.argv)>2 else 'tools/dev/muestras/transmutador679');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--allow-file-access-from-files'])
 pg=b.new_page(viewport={'width':1100,'height':700},has_touch=True);errs=[]
 pg.on('pageerror',lambda e:errs.append(str(e)))
 pg.on('console',lambda m:errs.append(m.text) if m.type=='warning' and 'hook ' in m.text else None)
 pg.route('https://raw.githubusercontent.com/**/update/version.json*',lambda r:r.abort())
 pg.goto(sys.argv[1]);pg.locator('#tNew').click();pg.locator('[data-c="transmutador"]').click();pg.locator('#ccName').fill('Efectos visibles');pg.locator('#ccGo').click();pg.locator('#introOk').click()
 pg.wait_for_function('TM_VFX678_SHEET.naturalWidth>0')
 pg.evaluate('''()=>{
  window.tmDraws=[];const paint=ctx.drawImage.bind(ctx);
  ctx.drawImage=function(img,...a){
   if(img===TM_VFX678_SHEET&&ctx.globalAlpha>0){
    const m=ctx.getTransform(),pt=m.transformPoint({x:0,y:0});
    if(pt.x>=0&&pt.x<=ctx.canvas.width&&pt.y>=0&&pt.y<=ctx.canvas.height)tmDraws.push({row:TM_VFX678_FRAMES.findIndex(r=>r.some(s=>s[0]===a[0]&&s[1]===a[1])),x:pt.x,y:pt.y,alpha:ctx.globalAlpha});
   }return paint(img,...a);
  };
  G.P.ifr=100;G.ents=G.ents.filter(e=>e.type!=='mob');
 }''')
 report=[]
 for form,offset in [('insecto',0),('pequena',4)]:
  pg.evaluate('(f)=>{G.P.busy=0;if(tmActive(G.P))tmToggle(G.P);tmToggle(G.P,f)}',form)
  pg.wait_for_function('f=>tmActive(G.P)&&tmFormId(G.P)===f',arg=form)
  for slot in range(4):
   pg.evaluate('G.P.busy=0;G.P.mp=G.P.S.maxmp;G.P.cds={};G.P.dir="right";G.fx=[];tmDraws=[]')
   pg.locator(f'#tmControls [data-tmt="{slot}"]').tap()
   pg.wait_for_function('(r)=>tmDraws.some(d=>d.row===r)',arg=offset+slot,timeout=7000)
   if form=='insecto' and slot==0:
    pg.wait_for_function('G.ents.some(e=>e.type==="proj"&&e.art==="tmspit")')
    pg.evaluate('G.fx=[];tmDraws=[]')
    pg.wait_for_function('tmDraws.some(d=>d.row===0)')
   pg.screenshot(path=str(out/f'{form}-{slot}-juego.png'))
   report.append({'form':form,'skill':slot,'worldDraws':pg.evaluate('tmDraws')})
  # The normal attack button's actual entry point must paint generated punch VFX too.
  pg.evaluate('G.P.busy=0;G.P.atkCd=0;G.fx=[];tmDraws=[];basicAttack()')
  pg.wait_for_function('(r)=>tmDraws.some(d=>d.row===r)',arg=2 if form=='insecto' else 4)
 assert not errs,errs
 (out/'canvas-visible.json').write_text(json.dumps(report,indent=2))
 print('PASS: actual touch buttons for all 8 skills and native punches paint visible generated RGBA frames through the complete world render pipeline; no hook/runtime errors')
 b.close()
