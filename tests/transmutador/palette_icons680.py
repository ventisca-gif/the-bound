"""Verify Astral native palette in four directions and actual equipment-icon CSS/atlas pixels."""
from pathlib import Path
import base64,json,sys
from playwright.sync_api import sync_playwright
out=Path(sys.argv[2] if len(sys.argv)>2 else 'tools/dev/muestras/transmutador680');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--allow-file-access-from-files'])
 pg=b.new_page(viewport={'width':1100,'height':700},has_touch=True);errs=[]
 pg.on('pageerror',lambda e:errs.append(str(e)))
 pg.on('console',lambda m:errs.append(m.text) if m.type=='warning' and 'hook ' in m.text else None)
 pg.route('https://raw.githubusercontent.com/**/update/version.json*',lambda r:r.abort())
 pg.goto(sys.argv[1]);pg.locator('#tNew').click();pg.locator('[data-c="transmutador"]').click();pg.locator('#ccName').fill('Titán Astral');pg.locator('#ccGo').click();pg.locator('#introOk').click()
 icons=pg.evaluate('''()=>{
  const items=Object.values(ITEMS).filter(i=>i.t==='armor'||(i.t==='weapon'&&i.cls==='transmutador'));
  const result=[];
  for(const it of items){
   for(const explicit of it.icon[0]==='ap_gear'?[false,true]:[false]){
    const spec=explicit?[...it.icon,'transmutador']:it.icon,box=document.createElement('div');box.innerHTML=iconHTML(spec,32);document.body.append(box);
    const ico=box.querySelector('.ico'),x=parseFloat(ico.style.backgroundPositionX),y=parseFloat(ico.style.backgroundPositionY);
    if(!Number.isFinite(x)||!Number.isFinite(y))throw Error('blank icon CSS '+it.id+' explicit='+explicit);
    const pixels=ICON.canvas.getContext('2d').getImageData(Math.round(-x/2),Math.round(-y/2),16,16).data;
    let ink=0;for(let j=3;j<pixels.length;j+=4)if(pixels[j]>0)ink++;
    if(!ink)throw Error('transparent icon '+it.id);
    result.push({id:it.id,explicit,ink});box.remove();
   }
  }return result;
 }''')
 (out/'iconos-verificados.json').write_text(json.dumps(icons,indent=2))
 # Equip actual objects and inspect native character/inventory panels.
 pg.evaluate('''()=>{const P=G.P;P.lv=700;
  P.equip={...P.equip,weapon:{id:'w_transmutador_1'},head:{id:'h_1'},body:{id:'b_1'},legs:{id:'l_1'},feet:{id:'f_1'}};
  P.inv=Object.values(ITEMS).filter(i=>i.t==='weapon'&&i.cls==='transmutador').map(i=>({id:i.id,q:1}));
  ['h_1','b_1','l_1','f_1','h_20','b_20','l_20','f_20'].filter(id=>ITEMS[id]).forEach(id=>P.inv.push({id,q:1}));
  calcStats(P);refreshLook();openPanel('char');
 }''')
 for slot in ['weapon','head','body','legs','feet']:
  assert pg.locator(f'[data-s="{slot}"] .ico').evaluate('(i)=>!!i.style.backgroundPosition'),slot
 pg.screenshot(path=str(out/'equipo-transmutador.png'))
 pg.evaluate("openPanel('inv')")
 assert pg.locator('.slot[data-i] .ico').count()>=37
 assert pg.locator('.slot[data-i] .ico').evaluate_all('(a)=>a.every(i=>!!i.style.backgroundPosition)')
 pg.screenshot(path=str(out/'inventario-transmutador.png'));pg.evaluate('closePanel();G.P.busy=0;tmToggle(G.P,"astral")')
 pg.wait_for_function('tmActive(G.P)&&tmFormId(G.P)==="astral"')
 data=pg.evaluate('''()=>{
  const P=G.P,A=tmAtlas(P),cv=mkCanvas(768,660),c=cv.getContext('2d');
  c.fillStyle='#25363c';c.fillRect(0,0,768,660);c.font='18px sans-serif';c.fillStyle='white';c.fillText('Titán Astral · blanco, rojo y negro',16,26);
  const names={down:'Frente',up:'Espalda',left:'Izquierda',right:'Derecha'};
  DIRS.forEach((d,col)=>{c.fillText(names[d],col*192+20,55);['idle','walk','atk'].forEach((anim,row)=>atlasBlit(c,A,A.idx[anim]+(anim==='walk'?1:0),DIRI[d],col*192,62+row*192,192,192));});
  const pixels=c.getImageData(0,62,cv.width,cv.height-62).data;
  let reds=0,whites=0,golds=0;
  for(let j=0;j<pixels.length;j+=4){const r=pixels[j],g=pixels[j+1],b=pixels[j+2];if(r>110&&r>g*1.5&&r>b*1.3)reds++;if(r>200&&g>200&&b>200)whites++;if(r>90&&g>50&&r>g*1.03&&g>b*1.25)golds++;}
  if(reds<100||whites<100||golds)throw Error('Astral palette pixels '+JSON.stringify({reds,whites,golds}));
  return cv.toDataURL();
 }''')
 (out/'titan-astral-cuatro-direcciones.png').write_bytes(base64.b64decode(data.split(',')[1]))
 # Every supported body uses the native look/anchors; recolouring must keep eyes/geometry valid.
 assert pg.evaluate('''()=>['m','f'].every(g=>BODY_T[g].every((bt,i)=>{
  const P={...G.P,app:{...G.P.app,g,bt:i}};const L=tmLook(P,'astral');
  return L.eyes==='verde'&&L.skin===TM_PAL.astral.skin&&L.top.m===TM_PAL.astral.m&&L.top.s===TM_PAL.astral.s&&L.feet.m===TM_PAL.astral.dark;
 }))''')
 pg.screenshot(path=str(out/'titan-astral-juego.png'))
 assert not errs,errs
 print('PASS: '+str(len(icons))+' armour/weapon icon variants contain atlas pixels and native CSS; character and inventory slots visible; Astral white/red/black palette in native four-direction atlas and all body structures; no runtime/hook errors')
 b.close()
