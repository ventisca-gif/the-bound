# python3 hornear_pugs.py [salida.js]  ->  src/…_v833b_pugs_data.js con las hojas de los dos pugs.
# Columnas: caminar 0-7, mordisco 8-15, reposo 16-19, comer 20-23 (solo de perfil). Filas: abajo, izquierda, arriba (la derecha es el espejo).
import sys,os,io,base64,glob; import numpy as np; from PIL import Image; from multiprocessing import Pool; from playwright.sync_api import sync_playwright
A=os.path.dirname(os.path.abspath(__file__)); ART=os.path.dirname(A); SRC=os.path.join(A,'../../../src/'); OUT=os.path.abspath(sys.argv[1]) if len(sys.argv)>1 else glob.glob(SRC+'*_v833a_misiones_xp.js')[0].replace('v833a_misiones_xp','v833b_pugs_data')
ALTO=48   # altura del reposo de frente, en píxeles a 2× (24 en el juego)
AN=[('walk',8),('atk',8),('idle',4),('eat',4)]; CU=[(d,a,i,n) for d in ('down','left','up') for a,n in AN for i in range(n)]
os.chdir(ART+'/px3d'); sys.path.insert(0,'.'); from px3d import *; from modelos_27_pug import *
def esc(j): (d,a,i,n),p=j; return shot(build('pug',a,i,n),d,200,170,p,100,130)
def hoja(L,cx,base,col):   # recorte común y simétrico, paleta de `col` colores, webp sin pérdida
    f=np.stack([np.array(i.convert('RGBA')) for i in L]); f[...,3]=np.where(f[...,3]>110,255,0); f[f[...,3]==0]=0; m=f[...,3].any(0); xs=np.where(m.any(0))[0]; ys=np.where(m.any(1))[0]
    h=int(max(cx-xs[0],xs[-1]+1-cx))+1; h+=h&1; y0=int(ys[0])-1; y0-=(base-y0)&1; y1=int(ys[-1])+2; y1+=(y1-y0)&1; f=f[:,y0:y1,cx-h:cx+h]; N=len(L)//3; o=Image.fromarray(f.reshape(3,N,y1-y0,2*h,4).transpose(0,2,1,3,4).reshape(3*(y1-y0),N*2*h,4))
    al=o.getchannel('A'); q=o.convert('RGB').quantize(col,Image.MEDIANCUT,dither=0).convert('RGB'); q.putalpha(al); b=np.array(q); b[b[...,3]==0]=0; q=Image.fromarray(b); w=io.BytesIO(); q.save(w,'webp',lossless=True,quality=100,method=6)
    return q,dict(w=2*h,h=y1-y0,ay=base-y0,src='data:image/webp;base64,'+base64.b64encode(w.getvalue()).decode())
alto=lambda im:im.getbbox()[3]-im.getbbox()[1]
if __name__=='__main__':
    p0=60*ALTO/alto(shot(build('pug','idle',0,4),'down',360,300,60,180,250))
    with Pool(4) as P: E=P.map(esc,[(j,p0) for j in CU],2)
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); g=b.new_page(); g.set_content('<body></body>'); g.add_script_tag(content=open(ART+'/clasico/clasico.js').read()+open(ART+'/clasico/pug.js').read())
        g.evaluate("()=>{const c0=claPose;claPose=(a,f,n)=>a==='eat'?Object.assign(c0('idle',f,n),{bob:0,eat:1}):c0(a,f,n)}")
        im=lambda j,k:Image.open(io.BytesIO(base64.b64decode(g.evaluate("([d,a,f,n,k])=>{claCuadro.k=k;return claCuadro('pug',d,a,f,n).toDataURL().split(',')[1]}",[*j,k])))).convert('RGBA'); k=ALTO/alto(im(('down','idle',0,4),1)); C=[im(j,k) for j in CU]; W,by=g.evaluate('[CLA_W,CLA_BY]'); b.close()
    s='// Hecho con tools/art/mascotas/hornear_pugs.py: los dos pugs a 2×. Columnas: caminar 0-7, mordisco 8-15, reposo 16-19, comer 20-23. Filas: abajo, izquierda, arriba.\nconst PUG_SRC = {};\n'
    for id,L,cx,ba in (('pug_canela',C,W//2,by),('pug_bruno',E,100,130)):
        q,o=hoja(L,cx,ba,120); print(id,o['w'],o['h'],o['ay'],q.size,len(o['src'])); s+=f"PUG_SRC.{id} = {{ w: {o['w']}, h: {o['h']}, ay: {o['ay']}, src: '{o['src']}' }};\n"
        if os.environ.get('VER'): q.save(f"{os.environ['VER']}/{id}.png")
    open(OUT,'w').write(s)
