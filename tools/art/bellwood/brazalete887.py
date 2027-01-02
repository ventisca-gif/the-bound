"""8.87: Brazalete Génesis (foto de Ventisca, 2 ene 2027). Dibuja el botón (124x170, se ve a 62x85) y el aro del dial (188, se ve al doble)
y escribe src/…_v887a_genesis_data.js.   python3 tools/art/bellwood/brazalete887.py [carpeta para revisar]"""
from PIL import Image, ImageDraw
import numpy as np, math
W,H=124,170; K=3.0; CX,CY=61.5,84.5
def P(l): return [(CX+(x-178)/K, CY+(y-247)/K) for x,y in l]
h=lambda s: tuple(int(s[i:i+2],16) for i in (1,3,5))
GR=[h(c) for c in('#0a3a14','#0f5a1e','#128a24','#1eaa32','#5ad85a')]; GY=[h(c) for c in('#343a46','#4c5462','#68707f','#8c95a4','#d4dbe4')]
BK=[h(c) for c in('#050608','#0c0e12','#171a20','#262b34','#3c444f')]; OUT=h('#050608')
def icono(luz='#7cc62c'):
    lz=np.array(h(luz),float); A=np.zeros((H,W,4),np.uint8); yy,xx=np.mgrid[0:H,0:W]; dx=xx-CX; dy=yy-CY; r=np.hypot(dx,dy); an=np.degrees(np.arctan2(dy,dx))
    def mask(pts):
        m=Image.new('1',(W,H)); ImageDraw.Draw(m).polygon(P(pts),fill=1); return np.array(m)
    def dil(m,n=2):
        o=m.copy()
        for _ in range(n):
            q=o.copy(); q[1:]|=o[:-1]; q[:-1]|=o[1:]; q[:,1:]|=o[:,:-1]; q[:,:-1]|=o[:,1:]; o=q
        return o
    def pon(m,pal,niv,bor=2):
        b=dil(m,bor); A[b]=(*OUT,255); n=np.clip(niv,0,4).astype(int); A[m,:3]=np.array(pal)[n][m]
    def borde(m,lado):   # canto iluminado (arriba-izquierda) y en sombra (abajo-derecha)
        s=np.zeros_like(m); 
        if lado<0: s[1:,1:]=m[:-1,:-1]; s=m&~s
        else: s[:-1,:-1]=m[1:,1:]; s=m&~s
        return s
    def nivel(m,base): n=np.full((H,W),base,int); n[borde(m,1)]-=1; n[borde(m,-1)]+=1; return n
    mir=lambda L:[(356-x,y) for x,y in L]; inv=lambda L:[(x,494-y) for x,y in L]
    # correa negra
    for v in (lambda L:L,inv):
        m=mask(v([(144,2),(213,2),(213,66),(144,66)])); n=nivel(m,1); n[(yy%5==0)]=3; pon(m,BK,n)
        # mordazas grises
    # alas verdes: la izquierda queda más oscura, como en la foto
    ala=[(114,8),(140,4),(140,76),(124,84),(124,98),(96,112),(58,158),(42,148),(84,100),(102,66),(110,30)]
    for v in (lambda L:L,inv):
        for z in (0,1):
            L=v(mir(ala) if z else ala); m=mask(L); n=nivel(m,2 if z else 1); pon(m,GR,n)
            a=v([(112,28),(140,28)]); a=mir(a) if z else a; q=P(a); y=round(q[0][1]); t=(yy==y)&m; A[t]=(*OUT,255); A[(yy==y+1)&m,:3]=GR[3 if z else 2]
    for v in (lambda L:L,inv):
        m=mask(v([(124,88),(178,80),(232,88),(232,108),(124,108)])); pon(m,GY,nivel(m,2))
    # pulsadores
    for z in (0,1):
        for L in ([(28,232),(60,232),(60,262),(28,262)],[(3,229),(38,229),(38,265),(3,265)]):
            m=mask(mir(L) if z else L); n=np.full((H,W),2); d=(yy-(CY-6)); n[d<2]=3; n[(d>=2)&(d<4)]=4; n[d>8]=1; n[d>10]=0; pon(m,GY,n)
    # arco verde
    ar=(r<=49.5)&(((an<-20)&(an>-160))|((an>20)&(an<160))); n=np.where(dx<0,1,2)+np.where(r>47.6,1,0); n=np.where((dy<0)&(dx<0)&(r>47.6),3,n); pon(ar,GR,n)
    for g in (-135,-90,-45,45,90,135):
        t=(np.abs((an-g+180)%360-180)*np.pi/180*r<.8)&ar; A[t]=(*OUT,255)
    # aro gris
    g=r<=43; n=np.full((H,W),2); n[(r>41)&(dx+dy<0)]=3; n[(r>41)&(dx+dy>14)]=1; n[(r<37)&(dx+dy<0)]=1; n[(r<37)&(dx+dy>10)]=3; pon(g,GY,n)
    br=g&(an>-152)&(an<-122); A[br,:3]=GY[4]; A[g&(an>-122)&(an<-117),:3]=GY[3]; A[g&(an>-118)&(an<-115),:3]=GY[4]
    for q in (-90,0,90,180):
        t=(np.abs((an-q+180)%360-180)*np.pi/180*r<.85)&g; A[t]=(*OUT,255)
    # fondo y reloj de arena
    f=r<=35.2; A[f]=(*OUT,255); A[f&(r>33.2)&(dx+dy>0),:3]=BK[3]; A[f&(r>33.2)&(dx+dy<=0),:3]=BK[2]
    d=(r<=30.6)&(np.abs(dx)<=8+np.abs(dy)*.66); e=dil(d,1)&f; A[e&~d,:3]=(lz*.38).astype(int)
    k=np.ones((H,W)); k[r<21]=1.1; k[r<12]=1.22; k[(r>28)]=.8; k[(r<=28)&(r>26.5)&(dy<0)]=1.35
    c=np.clip(lz[None,None]*k[...,None]+np.where(k>1.15,18,0)[...,None],0,255); A[d,:3]=c[d]
    w=f&(~d)&(r<30)&(dx<0)&(np.abs(r-27.5)<.9)&(dy<0); A[w,:3]=BK[4]
    return Image.fromarray(A)

def dial():
    """aro del dial: mismas medidas que tmReloj(376, true), con las caras entre 0,62 y 0,93 del radio"""
    N=188; A=np.zeros((N,N,4),np.uint8); yy,xx=np.mgrid[0:N,0:N]; x=(xx+.5)*2/N-1; y=(yy+.5)*2/N-1; r=np.hypot(x,y); an=np.degrees(np.arctan2(y,x)); l=np.where(r>0,-(x*.6+y*.8)/np.maximum(r,1e-6),0); b=2.2/N
    def capa(m,pal,t): A[m]=np.concatenate([np.array(pal)[np.clip(np.round(t),0,4).astype(int)],np.full((N,N,1),255)],2)[m].astype(np.uint8)
    def tinta(m): A[m]=(*OUT,255)
    ax,ay=abs(x),abs(y); izq=np.where(x<0,-.9,0)
    # alas verdes en las esquinas y mordazas grises
    u=(ax+ay)*.7071; v=abs(ax-ay)*.7071; d=np.maximum(v-(.20-(u-1)*.25),u-1.30); tinta(d<b); capa(d<-b*.3,GR,2.3+izq-(y>0)*.3+(d>-.03)*.9*(y<0)); tinta((v<b*.45)&(d<0))
    tinta(r<1+b*.4)
    q=(r<.985)&(r>.925); capa(q,GR,2.2+izq+np.where(r>.965,.9,0)+l*.5); tinta((r<=.925)&(r>.925-b))
    for g in range(0,360,30):
        m=(np.abs((an-g+180)%360-180)*np.pi/180*r<.011)&q; tinta(m)
    q=(r<=.925-b); capa(q,BK,1.5+l*.8+np.sin((r-.62)/.31*np.pi)*.6)
    q=(r<.912)&(r>.895)&(np.abs(((an/360*48+100)%1)-.5)<.16); capa(q,GR,3.6+l*.4)
    q=r<.60; tinta(r<.60+b); capa(q,GY,2+np.where(r>.58,l*1.2,0)+np.where(r<.56,-l*1.1,0)); m=q&(an>-152)&(an<-122); A[m,:3]=GY[4]; m=q&(((an>-120)&(an<-117)));A[m,:3]=GY[4]
    for g in (-90,0,90,180):
        tinta((np.abs((an-g+180)%360-180)*np.pi/180*r<.011)&q)
    tinta(r<.535); rf=.505; lz=np.array(h('#8ad432'),float); m=(r<rf)&(ax<.09+ay*.62); k=np.ones((N,N)); k[r<.40]=1.07; k[r<.26]=1.16; k[r>.475]=.72; k[(r>.44)&(r<=.475)&(y<0)]=1.25
    A[m,:3]=np.clip(lz*k[...,None],0,255)[m].astype(np.uint8); m=(r<rf)&(ax>=.09+ay*.62+.04); capa(m,BK,1.4+l*r*2)
    return Image.fromarray(A)
if __name__=='__main__':
    import sys,io,base64,glob,os
    R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../..'); I={'i':icono(),'d':dial()}
    if len(sys.argv)>1:
        for k,v in I.items(): v.save(f'{sys.argv[1]}/gen_{k}.png')
    def b64(im): o=io.BytesIO(); im.quantize(64,method=Image.Quantize.FASTOCTREE).save(o,'PNG',optimize=True); return 'data:image/png;base64,'+base64.b64encode(o.getvalue()).decode()
    f=os.path.join(R,'src','6'+'z'*30+'_v887a_genesis_data.js'); t='// Hecho por tools/art/bellwood/brazalete887.py: no editar a mano. Brazalete Génesis: i = botón (124x170), d = aro del dial (188).\nconst GEN_SRC = '+repr({k:b64(v) for k,v in I.items()})+';\n'; open(f,'w').write(t); print(len(t))
