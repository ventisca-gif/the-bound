from af import *
from multiprocessing import Pool
FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26); FS=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',42)
def fondo():
    b=np.zeros((H,W,3)); r=rng('cielo')
    for y in range(H): q=int(y/H*8)/8; b[y]=(24+q*26,28+q*22,54+q*34)
    for _ in range(26): x,y=r.randrange(W),r.randrange(90); b[y,x]=(150,160,200)
    b[OY+84:]=(58,52,66); b[OY+84]=(92,84,100)
    for _ in range(44): x,y=r.randrange(W-5),r.randrange(OY+87,H); b[y,x:x+r.randint(2,5)]=(44,40,54)
    return b
BG=fondo()
def z(j): g,i,d,f,au=j; return celda(g,AF[i],d,f,8,BG,au)
lab=lambda im,t,xy,f: ImageDraw.Draw(im).text(xy,t,font=f,fill=(255,236,170),stroke_width=4,stroke_fill=(16,12,24))
if __name__=='__main__':
    p=Pool(4)
    R=p.map(z,[(g,i,'down',2,True) for i in range(5) for g in 'mf']); cw,ch=W*4,H*2; S=Image.new('RGB',(cw*2+18,ch*3+24),(12,10,18))
    for i in range(5):
        c=Image.fromarray(np.concatenate(R[i*2:i*2+2],1)).resize((cw,ch),0); lab(c,AF[i][0],(12,8),FB); S.paste(c,(6+(i%2)*(cw+6),6+(i//2)*(ch+6)) if i<4 else (6+(cw+6)//2,6+2*(ch+6)))
    S.save('af_1_frente.png')
    R=p.map(z,[(g,i,d,2,False) for i in range(5) for g,d in (('m','left'),('f','left'),('m','up'),('f','up'))]); cw=W*8; S=Image.new('RGB',(cw+12,(ch+6)*5+6),(12,10,18))
    for i in range(5): c=Image.fromarray(np.concatenate(R[i*4:i*4+4],1)).resize((cw,ch),0); lab(c,AF[i][0],(12,8),FB); S.paste(c,(6,6+i*(ch+6)))
    S.save('af_2_perfil_y_espalda.png')
    R=p.map(z,[(g,i,'down',f%8,True) for i in range(5) for f in range(16) for g in 'mf']); fr=[]
    for n in range(80):
        i,f=divmod(n,16); a=np.concatenate(R[n*2:n*2+2],1).astype(float)
        if f<3: a+=(np.array([255,250,235])-a)*(.85,.5,.2)[f]
        im=Image.fromarray(a.astype(np.uint8)).resize((W*6,H*3),0); lab(im,AF[i][0],(20,14),FS); fr.append(im.quantize(160,dither=0))
    fr[0].save('af_3_animado.gif',save_all=True,append_images=fr[1:],duration=100,loop=0); import os; print(os.path.getsize('af_3_animado.gif')/1e6)
