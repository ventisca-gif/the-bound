# python3 hornear_clasico.py carpeta [ids] -> <id>.webp, <id>.mini.webp y <id>.json, igual que px3d/hornear_todo.py (después: empaquetar.py)
import sys,os,io,json,base64; A=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,A+'/../px3d'); from hornear import hornear; from PIL import Image; from playwright.sync_api import sync_playwright
import re,numpy as np
SRC=open(A+'/clasico.js').read()
def cols(id):   # los colores exactos del dibujo: así no se pierden los pequeños (ojos, pintura, joyas)
    i=SRC.index('CLA.'+id+' ='); j=SRC.find('// ------',i); return sorted(set(re.findall(r"'#([0-9a-f]{6})'",SRC[i:j]+SRC[SRC.index('const CLA_ACE'):SRC.index('// esqueleto común')]))|{'120e18'})
def limpio(im,C):   # paleta = colores del dibujo + 90 mezclas; cada píxel al más parecido
    m=im.convert('RGB').quantize(90,Image.MEDIANCUT,dither=0).getpalette()[:270]; P=[int(c[k:k+2],16) for c in C for k in (0,2,4)]; P=(P+m)[:768]; p=Image.new('P',(1,1)); p.putpalette(P+P[:3]*((768-len(P))//3)); return im.convert('RGB').quantize(palette=p,dither=0).convert('RGB')
out=sys.argv[1]; F_=[('idle',4),('walk',8),('atk',8),('hurt',1)]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/opt/pw-browsers/chromium'); g=b.new_page(); g.set_content('<body></body>'); g.add_script_tag(content=open(A+'/clasico.js').read())
    for id in (sys.argv[2].split(',') if len(sys.argv)>2 else g.evaluate('Object.keys(CLA)')):
        u=g.evaluate("""([id,F])=>{claCuadro.k=CLA_K[id]||1; const c=document.createElement('canvas'); c.width=CLA_W*21; c.height=CLA_H*3; const x=c.getContext('2d'); ['down','left','up'].forEach((d,r)=>{let k=0; for(const [a,n] of F) for(let f=0;f<n;f++) x.drawImage(claCuadro(id,d,a,f,n),CLA_W*k++,CLA_H*r);}); return c.toDataURL()}""",[id,F_]); W,H,by=g.evaluate('[CLA_W,CLA_H,CLA_BY]')
        im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA'); al=im.getchannel('A'); q=limpio(im,cols(id)); q.putalpha(al)
        im2,w,q=hornear(q,W,H,W//2,by); open(f'{out}/{id}.webp','wb').write(w); m=io.BytesIO(); im2.crop((15*q['w'],0,16*q['w'],q['h'])).resize((q['w']//2,q['h']//2),Image.BOX).save(m,'webp',lossless=True,quality=100,method=6); open(f'{out}/{id}.mini.webp','wb').write(m.getvalue()); json.dump(q,open(f'{out}/{id}.json','w')); print(id,q,len(w))
    b.close()
