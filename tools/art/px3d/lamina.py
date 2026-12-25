# python3 lamina.py "Título" id,id... salida.png  -> lámina para el móvil: ANTES | frente lado espalda ataque (mismo zoom)
import sys; from prueba import *
from PIL import ImageFont
def nom(id):   # nombre del juego si está el json que saca el dibujo de antes (antes_<id>.json junto a ORIG)
    p=f'{OR}/../antes_{id}.json'; return json.load(open(p))['n'] if os.path.exists(p) else id
if __name__=='__main__':
    ids=sys.argv[2].split(','); V_=[('idle',0,4,'down'),('idle',0,4,'left'),('idle',0,4,'up'),('atk',4,8,'left')]
    with Pool(4) as P: pp=P.starmap(fit,[(i,*[v*esc(i) for v in size(i)]) for i in ids]); ims=P.map(one,[(i,p,*v) for i,p in zip(ids,pp) for v in V_],1)
    F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s); CW,CH=300,300; o=Image.new('RGBA',(CW*5,CH*len(ids)+110),(110,140,80,255)); d=ImageDraw.Draw(o); d.rectangle((0,0,CW*5,110),fill=(30,36,24)); d.rectangle((0,110,CW,o.height),fill=(88,112,66)); d.text((20,12),sys.argv[1],font=F(40),fill='white')
    for c,t in enumerate(('ANTES','frente','perfil','espalda','ataque')): d.text((c*CW+20,70),t,font=F(28),fill=(255,215,110) if c else (200,210,190))
    for r,id in enumerate(ids):
        row=[Image.open(f'{OR}/{id}.png').convert('RGBA')]+ims[r*4:r*4+4]; row=[i.crop(i.getbbox()) for i in row]; m=max(max(i.size) for i in row); z=max(1,int((CW-16)/m*2)/2) if m<=CW else CW/m; y=110+r*CH
        for c,im in enumerate(row): im=im.resize((int(im.width*z),int(im.height*z)),0); o.alpha_composite(im,(c*CW+(CW-im.width)//2,y+CH-10-im.height))
        d.line((0,y+CH-1,CW*5,y+CH-1),fill=(70,92,52),width=2); d.text((10,y+8),f'{r+int(os.environ.get("NUM",1))}. {nom(id)}',font=F(22),fill='white')
    o.convert('RGB').save(sys.argv[3])
