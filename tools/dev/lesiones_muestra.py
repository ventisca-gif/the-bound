"""Render an injury-pose proposal with the current game's own renderer, without patching src/.
Usage: python3 tools/dev/lesiones_muestra.py file://$PWD/dist/preview-base.html [output-directory]
"""
import base64,io,json,sys,os,shutil
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]
out=Path(sys.argv[2] if len(sys.argv)>2 else root/'tools/dev/muestras/lesiones-propuesta');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('THEBOUND_CHROME') or shutil.which('google-chrome') or '/tmp/chromium',args=['--allow-file-access-from-files'])
 pg=b.new_page(viewport={'width':1100,'height':720});errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.goto(sys.argv[1]);pg.wait_for_function("typeof drawHero==='function'&&typeof BODY_T!=='undefined'")
 pg.evaluate((root/'tools/dev/lesiones_muestra.js').read_text())
 pg.evaluate('''window.injLook=(g,bt)=>{const app=normApp({...DEF_APP,g,bt,hs:g==='f'?0:0,hair:'castano',eyes:'azul',top:[0,'azul'],bot:[0,'marino'],shoe:[0,'negro']});const L=heroLook('guerrero',app,{}, {},{});L.weapon=null;L.back=null;return L;};''')
 def save(data,path):
  raw=base64.b64decode(data.split(',')[1]);path.write_bytes(raw);return Image.open(io.BytesIO(raw)).convert('RGBA')
 # Each row is one native body. Six columns compare healthy, one leg, one arm, two legs, two arms, mixed.
 for g in ['m','f']:
  data=pg.evaluate('''g=>{const rows=BODY_T[g].length,c=mkCanvas(1100,rows*140+92),x=c.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle='#182830';x.fillRect(0,0,c.width,c.height);x.fillStyle='#f5efdc';x.font='bold 25px sans-serif';x.fillText('THE BOUND · '+(g==='m'?'10 cuerpos masculinos':'12 cuerpos femeninos'),18,32);x.font='16px sans-serif';const names=['Sano','Una pierna','Un brazo','Dos piernas','Dos brazos','Piernas + brazo'];names.forEach((n,i)=>x.fillText(n,166+i*154,72));
   BODY_T[g].forEach((_,bt)=>{const y=90+bt*140,L=injLook(g,bt);x.fillStyle=bt%2?'#223944':'#1d333c';x.fillRect(0,y,1100,138);x.fillStyle='#e0d4ae';x.font='bold 17px sans-serif';x.fillText((g==='m'?'M':'F')+bt,14,y+45);x.font='14px sans-serif';x.fillText(bodyName(g,bt),14,y+67);INJURY_SAMPLE_STATES.forEach((s,i)=>{const a=injurySample(L,'right',s,1);x.drawImage(a.c,144+i*154,y+5,154,135);});});return c.toDataURL();}''',g)
  save(data,out/('todos-masculinos.png' if g=='m' else 'todos-femeninos.png'))
 frames=[]
 for frame in range(8):
  data=pg.evaluate('''f=>{const c=mkCanvas(960,650),x=c.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle='#182830';x.fillRect(0,0,c.width,c.height);x.fillStyle='#f7efdb';x.font='bold 25px sans-serif';x.fillText('THE BOUND · Lesiones con el motor original',20,34);x.font='16px sans-serif';x.fillText('Muestra animada · misma cara, cuerpo y ropa · cuatro direcciones',20,62);
   const states=['sano','pierna','brazo','piernas'],names=['Sano','Una pierna rota','Un brazo roto','Dos piernas: arrastre'];names.forEach((n,i)=>{x.fillStyle='#e0d4ae';x.fillText(n,16+i*240,105);});
   ['m','f'].forEach((g,j)=>{const L=injLook(g,2);states.forEach((s,i)=>{const y=120+j*260;x.fillStyle=j?'#223944':'#1d333c';x.fillRect(8+i*240,y,232,250);x.fillStyle='#536970';x.fillRect(20+i*240,y+205,208,1);const a=injurySample(L,'right',s,f%4);x.drawImage(a.c,16,12,96,92,24+i*240,y+37,192,184);x.fillStyle='#dee9eb';x.font='15px sans-serif';x.fillText(g==='m'?'Masculino · Atlético':'Femenino · Curvas',18+i*240,y+234);});});return c.toDataURL();}''',frame)
  im=save(data,out/'ejemplo.png') if frame==1 else Image.open(io.BytesIO(base64.b64decode(data.split(',')[1]))).convert('RGBA');frames.append(im)
 frames[0].save(out/'ejemplo.gif',save_all=True,append_images=frames[1:],duration=170,loop=0,disposal=2)
 # Four direction examples of dragging, limp and sling on both genders.
 data=pg.evaluate('''()=>{const c=mkCanvas(1000,1060),x=c.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle='#182830';x.fillRect(0,0,1000,1060);x.fillStyle='#fff1d2';x.font='bold 25px sans-serif';x.fillText('Cuatro direcciones · frente, espalda y ambos perfiles',15,32);['down','up','left','right'].forEach((d,i)=>{x.font='18px sans-serif';x.fillText({down:'Frente',up:'Espalda',left:'Izquierda',right:'Derecha'}[d],200+i*200,70);});['m','f'].forEach((g,j)=>['pierna','brazo','piernas'].forEach((s,k)=>{const y=90+(j*3+k)*160;x.fillStyle=(j*3+k)%2?'#223944':'#1d333c';x.fillRect(0,y,1000,158);x.fillStyle='#f1dfb4';x.font='16px sans-serif';x.fillText((g==='m'?'Masculino':'Femenino'),12,y+45);x.fillText({pierna:'Una pierna',brazo:'Un brazo',piernas:'Arrastre'}[s],12,y+69);['down','up','left','right'].forEach((d,i)=>x.drawImage(injurySample(injLook(g,2),d,s,1).c,160+i*200,y,180,158));}));return c.toDataURL();}''')
 save(data,out/'cuatro-direcciones.png')
 # Validate every body, direction, proposed state and animation frame, and preserve every native head pixel.
 checks=pg.evaluate('''()=>{let cases=0,headPixels=0;for(const g of ['m','f'])for(let bt=0;bt<BODY_T[g].length;bt++)for(const dir of DIRS)for(const state of INJURY_SAMPLE_STATES.filter(s=>s!=='sano'))for(let f=0;f<4;f++){const a=injurySample(injLook(g,bt),dir,state,f),dst=a.c.getContext('2d').getImageData(0,0,128,112).data,src=a.source;let n=0;for(let i=3;i<dst.length;i+=4)if(dst[i])n++;if(n<100)throw Error('empty');for(let y=0;y<src.h;y++)for(let x=0;x<src.w;x++){const i=y*src.w+x;if(src.t[i]!==5||!src.d[i])continue;const xx=x+Math.round((a.offset[0]+a.head.dx)*2),yy=y+Math.round((a.offset[1]+a.head.dy)*2);if(xx<0||yy<0||xx>=128||yy>=112)throw Error('head outside');const k=(yy*128+xx)*4,v=src.d[i];if(dst[k]!==uR(v)||dst[k+1]!==uG(v)||dst[k+2]!==uB(v))throw Error('head altered '+g+bt+dir+state);headPixels++;}cases++;}return {bodies:BODY_T.m.length+BODY_T.f.length,directions:4,cases,headPixels};}''')
 assert not errors,errors
 (out/'resultado.json').write_text(json.dumps(checks,indent=2));print(checks)
 b.close()
