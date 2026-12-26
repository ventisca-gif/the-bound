"""Muestra (26 dic 2026): SSJ infinito, melena gigante. NO está en el juego. Dentro de la carpeta de los cuerpos (af/cuerpos.py y cuerpos_inf.py):
python3 <repo>/tools/art/linaje/inf/inf.py -> inf_1_frente.png, inf_2_perfil_y_espalda.png, inf_3_animado.gif"""
import sys,os; AQ=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[AQ+'/../s10',AQ+'/../af']
from s10 import *
from hojas import lab,FB,FS
from multiprocessing import Pool
import random
from scipy.ndimage import distance_transform_edt
W2,H2=256,292; OX2,OY2=34,44                 # lienzo grande y dónde cae en él el lienzo de 184×176
HX,HY=OX2+OX+48,OY2+OY+34                     # centro de la cabeza
SUELO=OY2+168; Y2,X2=np.mgrid[0:H2,0:W2]
CT=P('#1c0f04','#6a420e','#a87420','#dca838','#f6dc6c','#fffbd2')   # contorno, hondo, sombra, base, luz, brillo
def cinta(p0,p1,p2,p3,n=34):
    t=np.linspace(0,1,n)[:,None]; C=(1-t)**3*np.array(p0)+3*t*(1-t)**2*np.array(p1)+3*t*t*(1-t)*np.array(p2)+t**3*np.array(p3)
    T=np.gradient(C,axis=0); T/=np.maximum(np.hypot(*T.T),1e-6)[:,None]; return C,np.stack([-T[:,1],T[:,0]],1),t[:,0]
def mechon(I,A,pts,w,tono=0,raiz=.55,fino=False,FR=None):
    """mechón curvo de punta fina: contorno, sombra a un lado, luz al otro y un pelo oscuro por dentro"""
    C,N,t=cinta(*pts); hw=w/2*np.where(t<.32,raiz+(1-raiz)*np.sin(t/.32*np.pi/2),(1-np.clip((t-.32)/.68,0,1)**1.25)*.98+.02)
    if N[4:20,1].mean()>0: N=-N               # N apunta hacia arriba: ahí va la luz
    x0,y0=np.floor(C.min(0)-w-3).astype(int); x1,y1=np.ceil(C.max(0)+w+3).astype(int); x0,y0=max(x0,0),max(y0,0); x1,y1=min(x1,W2),min(y1,H2)
    if x1-x0<2 or y1-y0<2: return
    def faja(a,b,i0=0,i1=None):
        q=slice(i0,i1); L=np.concatenate([C[q]+N[q]*(hw[q]*a)[:,None],(C[q]+N[q]*(hw[q]*b)[:,None])[::-1]])-(x0,y0); im=Image.new('L',(x1-x0,y1-y0)); d=ImageDraw.Draw(im); L=[tuple(v) for v in L]; d.polygon(L,fill=255); return np.array(im)>0
    M=faja(-1,1); im=Image.new('L',(x1-x0,y1-y0)); ImageDraw.Draw(im).line([tuple(v) for v in C-(x0,y0)],fill=255,width=1); M|=np.array(im)>0
    pal=CT if tono==0 else [CT[0],CT[0],CT[1],CT[2],CT[3],CT[4]] if tono==1 else [CT[0],CT[0],CT[1],CT[1],CT[2],CT[3]]
    R=I[y0:y1,x0:x1]; Q=A[y0:y1,x0:x1]; o=dil(M)&~M; R[o]=pal[0]; R[M]=pal[3]
    R[M&faja(-1.3,-.3)]=pal[2]
    if not fino: R[M&faja(-1.3,-.78,2,-5)]=pal[1]
    R[M&faja(.12,.95,2,-3)]=pal[4]
    if w>=6 and tono<2: R[M&faja(.36,.78,4,-9)]=pal[5]
    if w>=9 and tono==0:
        im=Image.new('L',(x1-x0,y1-y0)); ImageDraw.Draw(im).line([tuple(v) for v in (C-N*(hw*.12)[:,None])[3:17]-(x0,y0)],fill=255); R[M&(np.array(im)>0)]=pal[1]
    Q|=M|o
def lote(sem,n,r0,r1,w,esp,ejes,f,amp,vuelta=.5,jit=.5):
    """n mechones repartidos en círculo. r0,r1: dónde nace y acaba (1 = borde de la melena); ejes(ang) -> centro y borde"""
    r=random.Random(sem); L=[]; orden=list(range(n)); r.shuffle(orden)
    for i in orden:
        a=(i+r.uniform(-jit,jit))/n*2*math.pi; B=ejes(a); 
        if B is None: continue
        rad=r1*r.uniform(.86,1.1); s=r.choice((-1,1)); fase=r.uniform(0,6.28); k=r.uniform(.6,1.2)*vuelta
        h=np.array((HX,HY),float); e=np.array(B,float); v=e-h; D=np.hypot(*v); u=v/D; nn=np.array((-u[1],u[0]))
        sw=amp*math.sin(2*math.pi*f/8+fase); p0=h+v*r0*r.uniform(.8,1.2); L_=D*(rad-r0)
        p1=p0+u*L_*.35+nn*s*L_*.22*k; p2=p0+u*L_*.80+nn*(s*L_*.34*k+sw*.6); p3=p0+u*L_*(1.02-.10*k)-nn*(s*L_*.36*k-sw)     # panza a un lado y punta que vuelve
        L.append(((p0,p1,p2,p3),w*r.uniform(.75,1.2)))
    return L
def ejes(d,g):
    fx=1 if g=='m' else .97
    def E(a):
        c,s=math.cos(a),math.sin(a)
        if d=='left':     # la melena sale hacia arriba y hacia atrás (derecha); delante de la cara no hay nada
            if c<-.22 and s>-.55: return None
            rx=98 if c>0 else 62; return HX+6+c*rx,HY+20+s*(110 if s<0 else 110)
        return HX+c*102*fx,HY+18+s*(110 if s<0 else 120)
    return E
def peina(I,A,L,**k):
    for p,w in L: mechon(I,A,p,w,**k)
def melena(d,g,f,anda=0):
    """melena por detrás (o encima, de espalda): del borde hacia el centro"""
    I=np.zeros((H2,W2,3),np.uint8); A=np.zeros((H2,W2),bool); E=ejes(d,g); s=f'{d}{g}'
    im=Image.new('L',(W2,H2)); q=[E(a*math.pi/36) or (HX+2,HY+30) for a in range(72)]; ImageDraw.Draw(im).polygon([(HX+(x-HX)*.74,HY+(y-HY)*.74) for x,y in q],fill=255); m=np.array(im)>0; m&=(d!='left')|(X2>HX-2)|(Y2<HY); I[m]=CT[1]; A|=m   # fondo: sin huecos
    peina(I,A,lote(s+'0',40,.30,.86,18,0,E,f,1.8,.6),tono=2)
    peina(I,A,lote(s+'1',42,.40,1.0,15,0,E,f,4.5,.75),tono=1)
    peina(I,A,lote(s+'2',36,.32,.98,14,0,E,f,4,.75),tono=0)
    peina(I,A,lote(s+'3',26,.18,.78,14,0,E,f,2.8,.7),tono=0)
    peina(I,A,lote(s+'4',20,.06,.58,13,0,E,f,1.8,.6),tono=0)
    return I,A
def base(g,d,f,mus_,anda):
    """cuerpo en el lienzo grande y bajada de la cabeza"""
    I=np.zeros((H2,W2,3),np.uint8); A=np.zeros((H2,W2),bool)
    if mus_: i,a,dy=mus(g,'INFINITO',d,f,anda); I[OY2:OY2+H,OX2:OX2+W][a]=i[a]; A[OY2:OY2+H,OX2:OX2+W]=a; return I,A,dy
    B=np.array(Image.open(f"{g}_inf_{d}_{'walk%d'%(f//2) if anda else 'idle%d'%(f//4)}.png").convert('RGBA')); a=B[...,3]>0
    for x0,x1 in ((0,48),(48,96)) if d!='left' else ((0,96),):      # vendas azules en los tobillos y sin hebilla
        q=(B[...,:3].max(-1)<60)&(B[...,2]>=B[...,0])&a&(B[...,:3].sum(-1)>40); q[:70]=0; q[:,:x0]=0; q[:,x1:]=0; ys=np.where(q.sum(1)>3)[0]
        if len(ys):
            for k in range(4): m=q[ys[0]+k]; B[ys[0]+k,m,:3]=FAJ[2] if k%2==0 else FAJ[1]
    if d=='down':      # sin hebilla
        for y in range(66,70):
            for x in range(44,53):
                if B[y,x,0]>B[y,x,2]: B[y,x,:3]=FAJ[2 if y<68 else 1]
    if d=='down':
        for q in range(6): B[36+q//2,39+q,:3]=(74,42,18); B[36+q//2,56-q,:3]=(74,42,18)
    I[OY2+OY+22:OY2+OY+118,OX2+OX:OX2+OX+96][a]=B[a][:,:3]; A[OY2+OY+22:OY2+OY+118,OX2+OX:OX2+OX+96]=a; return I,A,22
def nacimiento(I,A,d,f,dy,g):
    """el pelo que nace en la cabeza: frente despejada, raíces hacia atrás y mechones largos por delante"""
    hx_,hy_=HX,HY+dy; w=lambda k,a=1.6:a*math.sin(2*math.pi*f/8+k); C=np.array((hx_,hy_))
    def m(p,W_,**k): mechon(I,A,[C+np.array(q,float) for q in p],W_,**k)
    hI=np.zeros_like(I); hA=np.zeros_like(A); xx,yy=X2-hx_,Y2-hy_
    if d=='down':
        # casco: solo corona y sienes; la frente queda a la vista (nace en pico)
        c=((xx/16.6)**2+((yy-1)/17)**2<=1)&(yy<-5.5+(np.abs(xx)/16)**2*15+2.0*(np.abs(xx)<2)-1.5*(np.abs(np.abs(xx)-6)<2.6)); k=np.where((xx*.5+yy)<-14,4,3); 
        for v in (3,4): hI[c&(k==v)]=CT[v]
        for x in range(-14,15,3): q=c&(np.abs(xx-x*(1+(-yy-9)*.02))<.6); hI[q]=CT[2]
        I[c]=hI[c]; A|=c; o=dil(c)&~c&(yy<-6)&(np.abs(xx)<14.5); I[o&(yy>-12)]=CT[1]
        for i,(x,tx,ty) in enumerate([(-15,-66,0),(15,70,-10),(-15,-74,-26),(15,66,-36),(-13,-60,-52),(13,54,-60),(-10,-42,-74),(10,34,-80),(-6,-20,-90),(6,16,-92),(-1,-4,-98)]):
            s=-1 if x<0 else 1; j=w(i,2.5); b_=(0,0,0,0,7,-8,12,-11,-13,12,9)[i]; m([(x*.9,-9+abs(x)*.55),(x*1.2+s*4-b_,-24+abs(x)*.5),(tx*.75-b_,ty*.8+(8 if i<4 else 0)),(tx+j-s*4+b_,ty+j+(14 if i<4 else 2))],11.5)
    elif d=='left':
        c=((xx/16.4)**2+((yy-1)/17.4)**2<=1)&((yy<-5.5+(xx+16)*.16)|((xx>-1+(yy+2)*.10)&(yy<15))); k=np.where((xx*.3+yy)<-13,4,3)
        for v in (3,4): I[c&(k==v)]=CT[v]
        for x in range(-12,16,3): I[c&(np.abs(xx-x-(yy+10)*.5)<.6)]=CT[2]
        A|=c; o=dil(c)&~c&(yy>-14)&(xx<8)&A; I[o]=CT[1]
        for i,(p,q) in enumerate([((4,12),(40,56)),((8,8),(66,34)),((11,2),(78,6)),((11,-5),(74,-28)),((8,-11),(54,-58)),((2,-14),(28,-78)),((-6,-14),(2,-84)),((-11,-11),(-20,-66))]):
            j=w(i,2.5); v=np.array(q)-p; n_=np.array((-v[1],v[0]))*.16*(-1 if i<4 else 1); m([p,np.array(p)+v*.3-n_*1.2,np.array(p)+v*.7-n_*1.4,(q[0]+j,q[1]+j)],12)
    if d=='down':
        lar=1.0 if dy>10 else 1.18; j=w(1,3); jj=w(2.4,4)
        m([(13,-6),(27,4),(29,30),(23+j,52*lar)],8); m([(15,-2),(34,12),(42,40),(52+jj,58*lar)],8,)
        m([(-15,-2),(-30,10),(-36,36),(-30-j,60*lar)],8)
        m([(-2,-14),(-21,-22),(-15,20),(-9+j*.6,60*lar)],5,raiz=.8,fino=True)              # el mechón que cae por delante de la cara
        for q in (((8,-13),(12,-9),(13,-2),(11.5,5)),((-9,-12),(-13,-8),(-14.5,0),(-13,8))): m(q,4,raiz=.8,fino=True)
    if d=='left': j=w(1,2.5); m([(-5,-13),(-20,-17),(-14,10),(-25+j,30)],5.5,raiz=.8,fino=True); m([(0,4),(-1,22),(13,36),(8+j,58)],7,raiz=.7)
def rizo(I,A,d,f,dy):
    """mechón larguísimo que rodea las piernas por delante"""
    if d=='up': return
    C=np.array((HX,HY+dy)); j=3*math.sin(2*math.pi*f/8+1); k=1.0 if dy<10 else .78; s=1
    if d=='down': mechon(I,A,[C+np.array(q,float)*(1,k) for q in ((52,42),(46,104),(4,104),(-24+j,76+j*.5))],7,raiz=.15)
    else: mechon(I,A,[C+np.array(q,float)*(1,k) for q in ((40,52),(26,104),(-6,102),(-24+j,80+j*.5))],7,raiz=.15)
def lomo(I,A,d,g,f,dy):
    """de espalda: la melena que cae por encima del cuerpo"""
    fin=SUELO-HY-dy; C=np.array((HX,HY+dy)); r=random.Random('esp'+g)
    peina(I,A,[q for q in lote('e1'+g,34,.02,.74,11,0,ejes('up',g),f,2.6,.8) if q[0][3][1]<HY+34])
    cc=(((X2-HX)/15)**2+((Y2-HY-dy+9)/9)**2<=1); I[cc]=CT[3]; q=cc&(np.abs((X2-HX)%4-1)<.6)&(Y2>HY+dy-12); I[q]=CT[2]; I[cc&(Y2<HY+dy-13)]=CT[4]; o=dil(cc)&~cc&(Y2<HY+dy-8); I[o]=CT[1]
    for fila,(n,y0,lar,an_) in enumerate(((8,8,1.0,46),(7,-4,.80,38),(6,-12,.60,30))):     # tres capas que caen, cada mechón a su aire
        for i in sorted(range(n),key=lambda i:-abs(i-(n-1)/2)+r.random()):
            x=(i-(n-1)/2)/((n-1)/2); s=r.choice((-1,1)); j=2.6*math.sin(2*math.pi*f/8+i*1.4+fila); L_=(fin-7)*lar*r.uniform(.84,1.05)*(1+.22*abs(x)); k=r.uniform(5,11)*s
            mechon(I,A,[C+np.array(q,float) for q in ((x*9,min(y0-12,-11)),(x*an_*.7+k*.6,y0+L_*.14),(x*an_+k*1.3,L_*.7),(x*an_*1.06-k+j,L_))],r.uniform(12,15))
    for x,tx,ty in ((-9,-52,-56),(9,48,-62),(-4,-26,-84),(4,22,-88),(0,-4,-70)): j=2.4*math.sin(2*math.pi*f/8+x); mechon(I,A,[C+np.array(q,float) for q in ((x,-9),(x*1.8,-28),(tx*.9,ty*.7),(tx+j-(5 if x>0 else -5),ty+j))],14)
def delante(g,d,f,dy):
    """solo la capa de pelo que va por delante del cuerpo (magenta = vacío)"""
    I=np.zeros((H2,W2,3),np.uint8); I[:]=(255,0,255); A=np.ones((H2,W2),bool)
    if d=='up': lomo(I,A,d,g,f,dy)
    else: nacimiento(I,A,d,f,dy,g); rizo(I,A,d,f,dy)
    return I,(I!=(255,0,255)).any(-1)
def figura(g,d='down',f=0,mus_=True,anda=False):
    b,ba,dy=base(g,d,f,mus_,anda); I,A=melena(d,g,f)
    if d!='up': I[ba]=b[ba]; A|=ba
    else: pie=ba&(Y2>SUELO-17); I[pie]=b[pie]; A|=pie      # de espalda la melena tapa casi todo; se ven los pies
    i,a=delante(g,d,f,dy); I[a]=i[a]; return I,A|a
def fondo2():
    b=np.zeros((H2,W2,3)); r=random.Random('cielo')
    for y in range(H2): q=int(y/H2*9)/9; b[y]=(20+q*24,22+q*20,46+q*34)
    for _ in range(46): x,y=r.randrange(W2),r.randrange(150); b[y,x]=(150,160,200)
    b[SUELO-6:]=(54,48,62); b[SUELO-6]=(88,80,98)
    for _ in range(70): x,y=r.randrange(W2-6),r.randrange(SUELO-2,H2); b[y,x:x+r.randint(2,5)]=(42,38,52)
    return b
BG2=fondo2()
def celda(j):
    g,d,f,mu,an=j; I,A=figura(g,d,f,mu,an); fl=0 if an else round(5+2*math.sin(2*math.pi*f/8))   # quieto: flota
    B=BG2.copy(); a=26 if mu else 17; m=((X2-HX)/(a-fl*.8))**2+((Y2-SUELO)/4)**2<=1; B[m]*=.55
    I=np.roll(I,-fl,0); A=np.roll(A,-fl,0); p=.5+.5*math.sin(2*math.pi*f/8)
    X=A
    D=distance_transform_edt(~A); 
    for n,c,al in ((10+2*p,(214,120,20),.26),(5.5+p,(250,176,40),.40),(2.3,(255,232,130),.7)): q=(D<=n)&~A; B[q]=B[q]*(1-al)+np.array(c)*al
    r=random.Random('chispa')
    for _ in range(26):     # chispas doradas que suben
        x=r.randrange(12,W2-12); y=(r.randrange(H2)-f*H2//8*r.choice((1,1)))%H2; l=r.choice((1,2,2,3)); 
        for q in range(-l,l+1): B[min(max(y+q,0),H2-1),x]=(255,240,160); 
        if l>1: B[y%H2,max(x-1,0):x+2]=(255,250,214)
    B[A]=I[A]; return B.clip(0,255).astype(np.uint8)
def pon(c,t): lab(c,t,(12,c.height-40),FB)
def une(R,k=2): c=np.concatenate(R,1); return Image.fromarray(c).resize((c.shape[1]*k,c.shape[0]*k),0)
if __name__=='__main__':
    p=Pool(4); que=os.environ.get('QUE','todo'); w=W2*2; h=H2*2
    TX=('Hombre · cuerpo normal','Mujer · cuerpo normal','Hombre · musculoso','Mujer · musculosa')
    R=p.map(celda,[(g,'down',2,mu,False) for mu in (0,1) for g in 'mf']); S=Image.new('RGB',(w*2+18,h*2+18),(12,10,18))
    for i in range(4): c=une(R[i:i+1]); pon(c,TX[i]); S.paste(c,(6+(i%2)*(w+6),6+(i//2)*(h+6)))
    S.save('inf_1_frente.png')
    R=p.map(celda,[(g,d,3,mu,True) for mu in (0,1) for d in ('left','up') for g in 'mf']); S=Image.new('RGB',(w*4+30,h*2+18),(12,10,18))
    for i in range(8): c=une(R[i:i+1]); pon(c,TX[(i//4)*2+i%2]); S.paste(c,(6+(i%4)*(w+6),6+(i//4)*(h+6)))
    S.save('inf_2_perfil_y_espalda.png')
    if que=='fijo': sys.exit()
    pl=[('down',f%8,False) for f in range(16)]+[(d,f%8,True) for d in ('down','left','up') for f in range(16)]
    J=sorted(set((g,d,f,mu,an) for d,f,an in pl for g in 'mf' for mu in (0,1))); D=dict(zip(J,p.map(celda,J,2))); fr=[]
    for d,f,an in pl:
        im=une([np.concatenate([D[(g,d,f,mu,an)] for mu in (0,1) for g in 'mf'],1)],1); im=Image.fromarray(np.concatenate([np.concatenate([D[(g,d,f,mu,an)] for g in 'mf'],1) for mu in (0,1)],0)).resize((W2*4,H2*4),0); fr.append(im)
    pq=Image.fromarray(np.concatenate([np.array(fr[i]) for i in (0,20,36,52)],0)).quantize(200,dither=0); fr=[i.quantize(palette=pq,dither=0) for i in fr]
    fr[0].save('inf_3_animado.gif',save_all=True,append_images=fr[1:],duration=100,loop=0); print(os.path.getsize('inf_3_animado.gif')/1e6)
