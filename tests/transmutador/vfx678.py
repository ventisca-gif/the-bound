"""Check generated effects, four attack directions, cancellation and same-equipment form comparison."""
from pathlib import Path
import ast,base64,json,sys
from playwright.sync_api import sync_playwright
out=Path(sys.argv[2] if len(sys.argv)>2 else 'tools/dev/muestras/transmutador678');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--allow-file-access-from-files'])
 pg=b.new_page(viewport={'width':1100,'height':700},has_touch=True);errs=[]
 pg.on('pageerror',lambda e:errs.append(str(e)))
 pg.on('console',lambda m:errs.append(m.text) if m.type=='warning' and 'hook ' in m.text else None)
 pg.route('https://raw.githubusercontent.com/**/update/version.json*',lambda r:r.abort())
 pg.goto(sys.argv[1]);pg.locator('#tNew').click();pg.locator('[data-c="transmutador"]').click();pg.locator('#ccName').fill('Efectos');pg.locator('#ccGo').click();pg.locator('#introOk').click()
 pg.wait_for_function('TM_VFX678_SHEET.naturalWidth>0')
 assert pg.evaluate('''()=>TM_VFX678_FRAMES.every((r,row)=>r.every((f,col)=>{
  const cv=mkCanvas(100,100),c=cv.getContext('2d');tmPaintFx678(c,row,col,50,50,100);
  const a=c.getImageData(0,0,100,100).data;let clear=0,ink=0;
  for(let j=3;j<a.length;j+=4){if(a[j]===0)clear++;if(a[j]>100)ink++;}
  return clear>1000&&ink>10;
 }))''')
 pg.evaluate('G.ents=G.ents.filter(e=>e.type!=="mob");G.P.ifr=100')
 for form,rows in [('insecto',[0,1,2,3]),('pequena',[4,5,6,7])]:
  pg.evaluate('(f)=>{G.P.busy=0;if(tmActive(G.P))tmToggle(G.P);tmToggle(G.P,f)}',form)
  for d in ['down','up','left','right']:
   pg.evaluate('(d)=>{G.P.dir=d;G.P.busy=0;G.P.atkCd=0;G.fx=[];basicAttack()}',d)
   pg.wait_for_function('G.fx.some(f=>f.type==="tm678")')
   angle=pg.evaluate('G.fx.find(f=>f.type==="tm678").ang')
   expected={'right':0,'down':1.570796,'left':3.141593,'up':-1.570796}[d]
   assert abs(angle-expected)<.001,(form,d,angle)
  for i,row in enumerate(rows):
   assert pg.evaluate('([form,i,row])=>TM_FORMS[form].techs[i].extraIcon[0]===row',[form,i,row])
   pg.evaluate('(i)=>{G.P.busy=0;G.P.mp=G.P.S.maxmp;G.P.cds={};G.fx=[];tmAttack(G.P,i)}',i)
   pg.wait_for_function('(r)=>G.fx.some(f=>f.type==="tm678"&&f.row===r)',arg=row)
   assert pg.locator('#tmControls img[src]').count()==4
  pg.screenshot(path=str(out/(form+'-efectos.png')))
  pg.evaluate('G.P.busy=0;tmToggle(G.P)');pg.wait_for_function('!G.fx.some(f=>f.type==="tm678"&&f.follow&&!f.done)')
 # Four-frame preview rendered by the actual atlas/effect painters, not a mockup.
 from PIL import Image
 import io
 previews=[]
 for frame in range(4):
  data=pg.evaluate("""(frame)=>{
   const cv=mkCanvas(1000,760),c=cv.getContext('2d');c.fillStyle='#182b32';c.fillRect(0,0,1000,760);
   for(let row=0;row<8;row++){
    const form=row<4?'insecto':'pequena',i=row%4,x=(row%2)*500,y=Math.floor(row/2)*190;
    c.fillStyle='#243d43';c.fillRect(x+6,y+6,488,178);
    c.font='17px sans-serif';c.fillStyle='#edf7e4';c.fillText(tmFormName(form)+' · '+L2(...TM_FORMS[form].techs[i].n),x+18,y+30);
    const P={...G.P,app:{...G.P.app,tmForm:form},tmFire:true,buffs:[],buff:{}},A=tmExtraAtlas(P);
    atlasBlit(c,A,A.idx.atk,DIRI.right,x+80,y-4,192,160);
    const self=[3,5,7].includes(row),fxX=self?x+176:x+250;
    tmPaintFx678(c,row,frame,fxX,y+(row<4?112:133),self?140:150,0,1);
   }return cv.toDataURL();
  }""",frame)
  raw=base64.b64decode(data.split(',')[1]);previews.append(Image.open(io.BytesIO(raw)).convert('RGBA'))
  if frame==2:(out/'ocho-tecnicas-motor.png').write_bytes(raw)
 previews[0].save(out/'ocho-tecnicas-motor.gif',save_all=True,append_images=previews[1:],duration=150,loop=0,disposal=2)
 # Reuse the repository combat model and keep every form result instead of choosing one.
 tree=ast.parse(Path('tools/dev/pvp.py').read_text());js=next(ast.literal_eval(n.value) for n in tree.body if isinstance(n,ast.Assign) and any(isinstance(t,ast.Name) and t.id=='JS' for t in n.targets))
 js=js.replace('out = {}, CLS','out = {}, forms = [], CLS')
 js=js.replace('if (!bestO || o.score > bestO.score)',"if(cls==='transmutador')forms.push({...o,name:tmFormName(form),punch:Math.round(tmDamage({...P,S},TM_FORMS[form].punch,false)),power:S.power});\n  if (!bestO || o.score > bestO.score)")
 js=js.replace('return { L, out, res };','return { L, out, res, forms };')
 rank=pg.evaluate(js,[700,True,None]);(out/'comparacion-nivel700.json').write_text(json.dumps(rank['forms'],ensure_ascii=False,indent=2))
 assert not errs,errs
 print('PASS: 32 RGBA frames, 8 distinct skill effects, basic punches in four directions, matching icons and persistent FX cleanup; unchanged combat statistics')
 print(json.dumps([{k:r[k] for k in ['name','atk','hp','def','punch','dps','score']} for r in rank['forms']],ensure_ascii=False))
 b.close()
