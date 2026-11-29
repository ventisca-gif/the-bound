"""Ten auras: actual wardrobe purchases, saved ownership, network, body pixels and world drawing."""
from pathlib import Path
import base64,io,json,sys
from PIL import Image
from playwright.sync_api import sync_playwright
out=Path(sys.argv[2] if len(sys.argv)>2 else 'tools/dev/muestras/auras681');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--allow-file-access-from-files'])
 pg=b.new_page(viewport={'width':1100,'height':700},has_touch=True);errs=[]
 pg.on('pageerror',lambda e:errs.append(str(e)))
 pg.on('console',lambda m:errs.append(m.text) if m.type=='warning' and 'hook ' in m.text else None)
 pg.route('https://raw.githubusercontent.com/**/update/version.json*',lambda r:r.abort())
 pg.goto(sys.argv[1]);pg.locator('#tNew').click();pg.locator('#ccName').fill('Prueba de auras');pg.locator('#ccGo').click();pg.locator('#introOk').click()
 pg.wait_for_function('Object.values(AURA681_ART).every(im=>im.naturalWidth>0)')
 assert pg.evaluate('AURA681_IDS.length===10&&new Set(AURA681_IDS).size===10&&Object.keys(COS_AURAS).length===21')
 pg.evaluate("G.P.gold=10000000;G.P.cosAuraOwn=['violeta'];G.P.cosAura='violeta';openPanel('wardrobe')")
 pg.locator('[data-waura]').click();assert pg.locator('[data-cab]').count()==21
 pg.locator('[data-cap="a681_dragon"]').click()
 assert pg.evaluate("G.P.gold===10000000&&G.P.cosAura==='violeta'&&G.P.cosAuraOwn.length===1")
 # Not enough gold must not spend, equip or unlock anything.
 pg.evaluate("G.P.gold=COS_AURAS.a681_abismo.pr-1")
 pg.locator('[data-cab="a681_abismo"]').scroll_into_view_if_needed();pg.locator('[data-cab="a681_abismo"]').click()
 assert pg.evaluate("G.P.gold===COS_AURAS.a681_abismo.pr-1&&!G.P.cosAuraOwn.includes('a681_abismo')&&G.P.cosAura==='violeta'")
 pg.evaluate('G.P.gold=10000000')
 ids=pg.evaluate('AURA681_IDS');purchases=[]
 for aid in ids:
  before=pg.evaluate('G.P.gold');price=pg.evaluate('(id)=>COS_AURAS[id].pr',aid);assert isinstance(price,int) and price>0
  pg.locator(f'[data-cab="{aid}"]').scroll_into_view_if_needed();pg.locator(f'[data-cab="{aid}"]').click()
  assert pg.evaluate('(id)=>G.P.cosAura===id&&G.P.cosAuraOwn.includes(id)',aid)
  assert pg.evaluate('G.P.gold')==before-price
  # Already-owned purchases stay free; the actual equipped button is disabled.
  assert pg.locator(f'[data-cab="{aid}"]').is_disabled()
  pg.evaluate('(id)=>cosAuraBuy(id)',aid);assert pg.evaluate('G.P.gold')==before-price
  purchases.append({'id':aid,'price':price,'goldAfter':before-price})
 pg.screenshot(path=str(out/'armario-compra.png'))
 result=pg.evaluate('''()=>{
  const P=G.P,S=JSON.stringify(calcStats(P)),combat=JSON.stringify(P.auras),gold=P.gold;
  for(const id of AURA681_IDS){if(!cosAuraEquip(id))throw Error('equip');if(JSON.stringify(calcStats(P))!==S||JSON.stringify(P.auras)!==combat)throw Error('combat changed');}
  const saved=JSON.parse(JSON.stringify(serializeP(P)));cosAuraState(saved);
  if(saved.cosAuraOwn.length!==11||saved.cosAura!==AURA681_IDS.at(-1))throw Error('save');
  const old={cosAuraOwn:['violeta'],cosAura:'violeta'};cosAuraState(old);if(old.cosAura!=='violeta')throw Error('old save');
  const legacy={};cosAuraState(legacy);if(legacy.cosAura!==null||legacy.cosAuraOwn.length)throw Error('migration');
  for(const id of AURA681_IDS){P.cosAura=id;const pr={},remote={};extraPresence(pr);extraRecv(remote,pr);if(remote.cosAura!==id)throw Error('presence '+id);}
  if(cosAuraEquip('unknown')||cosAuraBuy('__proto__'))throw Error('invalid accepted');
  cosAuraEquip(null);if(P.cosAura!==null||P.gold!==gold)throw Error('remove charged');
  return {gold:P.gold,owned:P.cosAuraOwn.length,statsUnchanged:true,combatAurasUnchanged:true,save:true,legacy:true,presence:true};
 }''')
 # Four directions of every supported body; compare the protected final hero pixels.
 bodies=pg.evaluate('''()=>{
  let bodyViews=0,composites=0,protectedPixels=0;const blank=mkCanvas(192,176);
  for(const g of ['m','f'])for(let bt=0;bt<BODY_T[g].length;bt++){
   const app=normApp({...DEF_APP,g,bt,hs:bt%Math.min(12,(g==='f'?HS_F:HS_M).length)}),L=heroLook('guerrero',app,{body:6,legs:6,feet:6},{},{});
   L.weapon=null;const A=buildAtlas(L,['idle','walk'],drawHero);
   for(const dir of DIRS){const f=cosAuraFrame(A,A.idx.idle,DIRI[dir]),src=f.c.getContext('2d').getImageData(0,0,96,96).data;
    const M=COS_AURA_FX.maskOf(f.c,f.key);if(M.bodyW<=0||M.bodyH<=0)throw Error('mask');bodyViews++;
    for(const id of AURA681_IDS){
     const cv=COS_AURA_FX.draw(f.c,f.key,id,1.25,{target:blank}),dst=cv.getContext('2d').getImageData(48,32,96,96).data;
     for(let j=0;j<src.length;j+=4)if(src[j+3]===255){if(src[j]!==dst[j]||src[j+1]!==dst[j+1]||src[j+2]!==dst[j+2]||dst[j+3]!==255)throw Error('body pixel '+id);protectedPixels++;}
     const fx=COS_AURA_FX.draw(f.c,f.key,id,1.25,{target:blank,effectOnly:true}),a=fx.getContext('2d').getImageData(0,0,192,176).data;
     let ink=0;for(let j=3;j<a.length;j+=4)if(a[j]>0)ink++;if(ink<20)throw Error('empty '+id);composites++;
    }
   }
  }
  if(WDA.frames.size>80||WDA.effects.size>24||COS_AURA_FX.cache.size>80)throw Error('cache');
  return {bodyViews,composites,protectedPixels,frameCache:WDA.frames.size,effectCache:WDA.effects.size,maskCache:COS_AURA_FX.cache.size};
 }''')
 # Native engine presentation of all ten designs, animated with the real aura compositors.
 previews=[]
 for frame in range(4):
  data=pg.evaluate('''(frame)=>{
   const cv=mkCanvas(1200,1000),c=cv.getContext('2d');c.fillStyle='#213039';c.fillRect(0,0,1200,1000);c.font='16px sans-serif';c.imageSmoothingEnabled=false;
   AURA681_IDS.forEach((id,i)=>{const x=(i%5)*240,y=Math.floor(i/5)*500,app=normApp({...DEF_APP,g:i%2?'f':'m',bt:i%3,hs:8}),L=heroLook('guerrero',app,{body:4,legs:4,feet:4},{},{});L.weapon=null;
    const A=getAtlas('a681:gallery:'+i,()=>buildAtlas(L,['walk'],drawHero)),f=cosAuraFrame(A,A.idx.walk+frame%4,DIRI.down),preview=COS_AURA_FX.draw(f.c,f.key,id,frame*.16);
    c.fillStyle='#2b4048';c.fillRect(x+4,y+4,232,492);c.fillStyle='#f4f2e3';c.fillText(COS_AURAS[id].n,x+12,y+30);c.fillStyle='#e4c58c';c.fillText(fmt(COS_AURAS[id].pr)+' oro',x+12,y+54);
    c.drawImage(preview,x+8,y+80,224,205);
   });return cv.toDataURL();
  }''',frame)
  raw=base64.b64decode(data.split(',')[1]);previews.append(Image.open(io.BytesIO(raw)).convert('RGBA'))
  if frame==2:(out/'diez-auras-motor.png').write_bytes(raw)
 previews[0].save(out/'diez-auras-motor.gif',save_all=True,append_images=previews[1:],duration=160,loop=0,disposal=2)
 # Actual world path: the cached aura effects must reach ctx, not just isolated previews.
 pg.evaluate('''()=>{closePanel();cosAuraEquip('a681_dragon');window.a681WorldPaints=0;const draw=ctx.drawImage.bind(ctx);
  ctx.drawImage=function(im,...a){if(im?.width===192&&im?.height===176&&[...WDA.effects.values()].includes(im))a681WorldPaints++;return draw(im,...a);};
 }''')
 pg.wait_for_function('a681WorldPaints>0');pg.screenshot(path=str(out/'dragon-en-juego.png'))
 pg.evaluate("cosAuraEquip('a681_marea');a681WorldPaints=0")
 pg.wait_for_function('a681WorldPaints>0');pg.screenshot(path=str(out/'marea-en-juego.png'))
 # Existing wardrobe remains reachable on the phone layout, including the final card.
 pg.set_viewport_size({'width':840,'height':420});pg.evaluate("openPanel('wardrobe');wdMode='aura';renderPanel()")
 pg.locator('[data-cab="a681_abismo"]').scroll_into_view_if_needed();assert pg.locator('[data-cab="a681_abismo"]').is_visible()
 pg.screenshot(path=str(out/'armario-movil.png'))
 assert not errs,errs
 result.update(bodies);result['purchases']=purchases;result['worldVisible']=True;result['mobileReachable']=True
 (out/'resultado.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
 print('PASS: 10 purchases, free preview, insufficient gold, no double charge, equip/remove, save migration and online IDs; '+str(bodies['composites'])+' aura/body composites preserve hero pixels; bounded caches, actual world drawing and mobile wardrobe; no runtime/hook errors')
 b.close()
