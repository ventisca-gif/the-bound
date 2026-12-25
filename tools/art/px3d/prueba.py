# python3 prueba.py id,id... salida.png  -> original + frente/lado/espalda + ataque + caminata
import sys,json,os,importlib,glob; from px3d import *; from multiprocessing import Pool
from PIL import ImageDraw
sys.path.insert(0,'.'); OR=os.environ.get('ORIG','/tmp/claude-0/s/667350800734/scratchpad/px/orig')
for f in sorted(glob.glob('modelos_*.py')): importlib.import_module(f[:-3])
def one(j):
    id,ppu,a,i,n,d=j; return shot(build(id,a,i,n),d,int(ppu*5.2),int(ppu*4.4),ppu,ppu*2.6,ppu*3.7)
TAM={'morena':(56,62)}   # dibujos de partida demasiado pequeños para el detalle nuevo
def size(id):
    if id in TAM: return TAM[id]
    p=f'{OR}/{id}.png'; s=Image.open(p).size if os.path.exists(p) else REG[id][1].get('size',(100,100)); return s
def esc(id): w,h=size(id); return (1.22 if max(w,h)<84 else 1.08 if max(w,h)<120 else 1)
if __name__=='__main__':
    ids=sys.argv[1].split(','); V_=[('idle',0,4,'down'),('idle',0,4,'left'),('idle',0,4,'up'),('atk',int(os.environ.get('AT','5')),8,'left')]
    with Pool(4) as P:
        pp=P.starmap(fit,[(i,*[v*esc(i) for v in size(i)]) for i in ids]); ims=P.map(one,[(i,p,*v) for i,p in zip(ids,pp) for v in V_],1)
    CW,CH=180,180; o=Image.new('RGBA',(CW*5,CH*len(ids)),(110,140,80,255)); d=ImageDraw.Draw(o)
    for r,id in enumerate(ids):
        row=ims[r*4:r*4+4]; bb=[i.getbbox() for i in row]; m=max(max(b[2]-b[0] for b in bb if b),max(b[3]-b[1] for b in bb if b)); z=max(1,int(CW/m*2)/2) if m<=CW else CW/m
        p=f'{OR}/{id}.png'
        if os.path.exists(p): im=Image.open(p); q=max(1,min(int(CW/im.width),int(CH/im.height))) if im.width<=CW and im.height<=CH else min(CW/im.width,CH/im.height); im=im.resize((int(im.width*q),int(im.height*q)),0); o.alpha_composite(im,(0,r*CH+CH-im.height))
        for c,(im,b) in enumerate(zip(row,bb)):
            if not b: continue
            im=im.crop(b); im=im.resize((int(im.width*z),int(im.height*z)),0); o.alpha_composite(im,((c+1)*CW+(CW-im.width)//2,r*CH+CH-im.height))
        d.text((4,r*CH+2),f'{id} ppu{pp[r]:.0f}',fill='white')
    h=(len(ids)+1)//2; q=Image.new('RGBA',(CW*10+10,CH*h),(40,50,30,255)); q.paste(o.crop((0,0,CW*5,CH*h)),(0,0)); q.paste(o.crop((0,CH*h,CW*5,CH*h*2)),(CW*5+10,0)); q.convert('RGB').save(sys.argv[2])
