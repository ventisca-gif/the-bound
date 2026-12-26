"""8.39 · SSJ 9, SSJ 9 completo y SSJ 10 (Colmillo Blanco, Colmillo Dorado y Titán de Ceniza): cuerpo musculoso propio y
capas de pelo para el cuerpo del jugador. Datos del juego: linaje3.py. Láminas para enseñar, dentro de la carpeta donde af/cuerpos.py dejó los cuerpos:  PYTHONPATH=<repo>/tools/art/linaje/af python3 <repo>/tools/art/linaje/s10/hojas10.py"""
from af import *
import af as AF_, fases as Q_
OROP=PAL['oro3']; NEG=P('#08080c','#15151c','#26262f','#3e3e4a','#6a6a7c')
PAL.update(b9=P('#4a4e6c','#8f93b4','#c9cce0','#f2f3fb','#ffffff'),lila=P('#4a2a66','#8c58ae','#b880d8','#d8b6ee','#ffffff'),g10=P('#26243a','#464260','#6a6688','#9591b2','#ccc8e0'),neg9=NEG)
BLA9=P('#4c5a72','#8fa2ba','#cfdbe6','#f2f7fb','#ffffff'); FAJ=P('#0a1434','#16265c','#24409a','#3f66c8','#86a6f0'); PIEL=SK5; GRIS=P('#4a4e62','#838aa0','#aeb6c6','#d3dae4','#f6f9fd')
VER=P('#16380a','#2c6a10','#479a16','#66c422','#a4ee5c'); PV9=P('#04140c','#0a2c18','#124426','#1e6038','#3c8a58'); LIMA=P('#1e4a08','#3a8410','#5cb81c','#86e034','#c4ff84')
AZU=P('#0c1030','#182050','#263478','#3c50a2','#6c84d0'); BOT=P('#06080c','#12161a','#232a2c','#3a4446','#64706e'); MOR=P('#22122e','#442858','#6c4486','#9a70b4','#d0aee4'); DOR=P('#6a4206','#b47c14','#e6b42c','#ffdc62','#fff4b0'); CUE=P('#260c08','#4c1c10','#7a3420','#a4543a','#cc8464')
VG=P('#0c3a18','#166428','#24903a','#3cba50','#86e68c')
FORMAS={
 'SSJ 9':dict(k='s9',s=.64,sk=PIEL,pelo='s9',pp='b9',ojos=('#8a0c14','#3a0408','#ff2430','#ff9a92'),cola='b9',aura=['#3a9a44','#bff0a8','#ffffff'],ray=0,rc=None),
 'SSJ 9 COMPLETO':dict(k='s9c',s=.68,sk=PIEL,pelo='s9c',pp='oro3',ojos=('#8a5a08','#4a2c04','#ffd020','#fff0a0'),cola='lila',aura=['#8a48cc','#e2b4ff','#ffe860'],ray=6,rc=('#00c896','#d8fff2')),
 'INFINITO':dict(k='inf',s=.68,sk=PIEL,pelo=None,pp='oro3',ojos=('#aab4c4','#2a1a10','#eef2f8','#ffffff'),cola=None),   # cuerpo sin pelo: la melena la pone inf/inf.py
 'SSJ 10':dict(k='s10',s=1.0,sk=GRIS,pelo='s10',pp='g10',ojos=('#c00818','#a00010','#ff3040','#ffffff'),cola='g10',aura=['#2c1648','#7c3cb0','#ff7a8c'],ray=4,rc=('#c01838','#ffe0e6'))}
def vol(I,A,cx,cy,rx,ry,pal,rot=0,cut=None,borde=True,brillo=True,OU=None):
    M=AF_.vol(I,A,cx,cy,rx,ry,pal,rot,cut,borde,brillo)
    if OU is not None: OU&=~M
    return M
def mech(img,al,b,t,w,pal,bend=0,filo=False):
    """mechón con filo blanco (melena lila)"""
    if not filo: return spike(img,al,b,t,w,pal,bend)
    spike(img,al,b,t,w,[pal[0],pal[3],pal[4],pal[4],pal[4]],bend,hl=False); I2=np.zeros_like(img); A2=np.zeros_like(al); u=lambda q,k:(b[0]+(t[0]-b[0])*k,b[1]+(t[1]-b[1])*k)
    spike(I2,A2,b,u(t,.86),w*.66,[pal[1],pal[1],pal[2],pal[2],pal[3]],bend*.86); img[A2]=I2[A2]
# --------------------------------------------------- pelos: (base, punta, ancho, curva[, color])
H9={ 's9':dict(a=[((37,44),(17,62),14,-5),((59,44),(79,62),14,5),((38,40),(8,52),15,-5),((58,40),(88,52),15,5)],
  b=[((61,40),(87,36),13,4),((36,40),(9,36),13,-4),((60,35),(88,18),14,5),((37,35),(8,18),14,-5),((57,30),(80,0),15,4),((40,30),(16,0),15,-4),((54,28),(68,-17),15,3),((43,28),(29,-17),15,-3),((49,28),(50,-24),17,0)],
  f=[((41,27),(35,-9),9,-5,'neg9'),((55,27),(62,-9),9,5,'neg9'),((49,30),(49,-15),12,0),((48,22),(47,37),8,1),((36,28),(33,54),6,2),((60,28),(64,54),6,-2),((55,25),(61,42),5,-3)]),
 's9c':dict(a=[(*q,'lila') for q in [((40,40),(0,76),24,-10),((56,40),(96,76),24,10),((38,46),(8,97),22,-7),((58,46),(88,97),22,7),((46,46),(28,107),19,-3),((50,46),(68,107),19,3),((38,34),(-8,54),19,-9),((58,34),(104,54),19,9)]],
  b=[((61,42),(84,48),12,4),((36,42),(12,48),12,-4),((61,36),(92,30),15,5),((36,36),(4,30),15,-5),((58,30),(82,6),15,5),((39,30),(14,6),15,-5),((54,28),(66,-17),15,3),((43,28),(30,-17),15,-3),((49,28),(48,-14),14,0)],
  f=[((37,32),(31,4),9,-3,'neg9'),((59,32),(66,4),9,3,'neg9'),((51,24),(61,45),7,-7)]),
 's10':dict(a=[],b=[((60,40),(76,38),10,3),((37,40),(21,38),10,-3),((60,35),(80,20),13,4),((37,35),(17,20),13,-4),((57,30),(74,3),14,4),((40,30),(24,4),14,-3),((53,27),(64,-10),14,3),((44,27),(37,-10),14,-1),((49,26),(52,-15),13,2)],f=[((48,22),(48,31),7,0),((40,25),(35,32),5,1),((56,25),(61,32),5,-1)],frente=1)}
L9={ 's9':dict(b=[((54,44),(68,64),14,4),((57,41),(86,50),15,5),((57,36),(94,28),15,6),((54,31),(86,8),16,6),((49,28),(72,-12),16,5),((43,28),(52,-22),14,2)],f=[((45,28),(56,-8),9,4,'neg9'),((39,29),(39,-14),11,0),((38,25),(31,38),7,1),((50,30),(47,54),7,1)]),
 's9c':dict(b=[(*q,'lila') for q in [((54,48),(64,104),22,5),((56,44),(82,100),24,8),((57,38),(98,80),24,10),((56,33),(100,54),20,8)]]+[((56,36),(92,34),14,6),((54,31),(88,12),15,6),((49,28),(74,-6),15,5),((43,28),(54,-17),14,3)],f=[((47,31),(59,4),9,4,'neg9'),((38,25),(29,42),7,5),((51,32),(49,46),7,1)]),
 's10':dict(b=[((56,42),(74,46),11,3),((57,37),(84,30),13,4),((54,31),(80,10),14,5),((49,28),(70,-7),14,4),((43,27),(54,-13),13,3)],f=[((38,27),(40,2),10,3),((36,24),(33,31),5,1),((51,30),(50,42),7,1)],frente=1)}
FM9=dict(down=[((38,44),(26,82),14,-4),((58,44),(70,82),14,4),((36,40),(16,68),12,-4),((60,40),(80,68),12,4)],left=[((53,42),(62,88),16,5),((56,42),(76,80),16,6),((57,39),(84,64),13,5)])
def paso2(f):
    """caminata pesada, 8 cuadros: fase de la pierna, altura del pie y balanceo"""
    p=2*math.pi*f/8; return math.cos(p),max(0,math.sin(p)),max(0,-math.sin(p)),abs(math.sin(p))
# poses del Infinito: por vista, (codo, mano, tamaño de la mano) de cada brazo; u hacia fuera del cuerpo (de perfil, - es delante)
POSE={'down':dict(ma0=(((2,66),(-14,64),1.5),((9,62),(4,72),1.0)),ma1=(((9,62),(4,72),1.0),((2,66),(-14,60),1.5)),ma2=(((3,72),(-10,78),1.45),((9,60),(6,66),1.0)),ma3=(((9,60),(6,66),1.0),((3,60),(-12,52),1.55)),
  kc0=(((-4,60),(-46,50),1.0),((9,62),(-3,48),1.1)),kc1=(((-4,60),(-45,51),1.0),((9,62),(-2,49),1.1)),kf0=(((-2,66),(-22,61),1.35),((-2,66),(-22,61),1.35)),kf1=(((-2,67),(-22,62),1.5),((-2,67),(-22,62),1.5)),
  gu0=(((9,90),(9,114),1.0),((9,90),(9,114),1.0)),gu1=(((9,91),(8,117),1.0),((9,91),(8,117),1.0)),gt0=(((6,80),(-2,88),1.3),((6,80),(-2,88),1.3)),gt1=(((1,68),(-13,62),1.5),((1,68),(-13,62),1.5)),
  gr0=(((11,64),(6,50),1.1),((11,64),(6,50),1.1)),gr1=(((13,65),(8,51),1.12),((13,65),(8,51),1.12)),tp0=(((6,60),(9,46),1.0),((11,72),(-10,104),.9))),
 'left':dict(ma0=(((-14,72),(-33,72),1.15),((13,64),(6,56),1.0)),ma1=(((13,64),(6,58),1.0),((-14,70),(-34,68),1.15)),ma2=(((-13,76),(-31,80),1.15),((13,62),(7,54),1.0)),ma3=(((12,62),(5,56),1.0),((-13,66),(-33,60),1.15)),
  kc0=(((12,66),(18,52),1.05),((6,60),(14,49),1.0)),kc1=(((12,66),(19,53),1.05),((6,60),(15,50),1.0)),kf0=(((-15,72),(-33,73),1.1),((-13,69),(-32,68),1.1)),kf1=(((-16,72),(-35,73),1.15),((-14,69),(-34,68),1.15)),
  gu0=(((17,88),(23,110),1.0),((-14,88),(-23,109),1.0)),gu1=(((17,89),(22,113),1.0),((-14,89),(-22,112),1.0)),gt0=(((-10,86),(-22,94),1.1),((-6,84),(-16,92),1.0)),gt1=(((-14,70),(-32,64),1.15),((-12,68),(-31,60),1.1)),
  gr0=(((9,64),(3,50),1.1),((4,62),(-6,50),1.0)),gr1=(((11,65),(5,51),1.1),((5,63),(-5,51),1.0)),tp0=(((-9,78),(-15,104),.9),((8,62),(6,46),1.0)))}
POSE['up']={k:v for k,v in POSE['down'].items()}; POSE['up'].update(kf0=(((3,72),(-4,80),.9),)*2,kf1=(((3,72),(-4,81),.9),)*2,ma0=(((8,74),(6,86),1.0),((9,62),(4,56),1.0)),ma1=(((9,62),(4,56),1.0),((8,74),(6,86),1.0)),ma2=(((8,78),(8,92),1.0),((9,60),(5,54),1.0)),ma3=(((9,60),(5,54),1.0),((8,70),(10,80),1.0)),gt1=(((6,80),(0,90),1.0),)*2)
def mus(g,nom,d='down',f=0,anda=False,at=-1,pose=None):
    """at: 0-3 = cuadros del puñetazo (carga, golpe, golpe, vuelta)"""
    S=FORMAS[nom]; K=S['k']; s=S['s']; fem=g=='f'; gig=K=='s10'; SK=S['sk']; I=np.zeros((H,W,3),np.uint8); A=np.zeros((H,W),bool)
    co,le,ld,bo=paso2(f) if anda else (0,0,0,0); b=math.sin(f*math.pi/4); lado=d=='left'; esp=d=='up'; fw=.86 if fem else 1.0
    alza=(bo*3-1 if anda else b*1.1)*(s*.6+.4)   # cuerpo sube y baja
    X_=lambda u:48+u*s; Y_=lambda v,al_=1:110-v*s-(alza if al_ else 0)
    xx=XX-OX; yy=YY-OY
    def V(u,v,ru,rv,pal,rot=0,al_=1,cut=None,borde=True,br=True): return vol(I,A,X_(u),Y_(v,al_),max(ru*s,1.4),max(rv*s,1.4),pal,rot,cut,borde,br,OU)
    def ln(pts,col,w=1,M=None,al_=1): linea(I,[(X_(u),Y_(v,al_)) for u,v in pts],col,w,M)
    def cur(p,q,r,col,w=1,M=None,al_=1): ln(curva(p,q,r),col,w,M,al_)
    OU=np.zeros_like(A)   # contorno ya puesto: no se vuelve a engordar
    def edge(n=2): o=dil(A&~OU,n)&~A; I[o]=OUT; A[:]=A|o; OU[:]=OU|o
    def pol(pts,pal,al_=1,luz=0,cut=None,borde=True):
        im=Image.new('L',(W,H)); ImageDraw.Draw(im).polygon([(X_(u)+OX,Y_(v,al_)+OY) for u,v in pts],fill=255); M=np.array(im)>0
        if cut is not None: M&=cut
        if borde: q=dil(M)&~M&A; I[q]=pal[0]
        us=[p[0] for p in pts]; c0=X_((min(us)+max(us))/2); hw=max((max(us)-min(us))/2*s,1); t=(xx-c0)/hw; k=np.full((H,W),2); k[t<-.45+luz]=3; k[t>.5+luz]=1; k[t>.86+luz]=0 if luz==0 else 1
        for q in range(4): I[M&(k==q)]=pal[q]
        A[:]=A|M; OU[:]=OU&~M; return M
    def bajo(M,n): q=np.zeros_like(M); q[:-n]=M[n:]; return M&~q   # las n filas de abajo de una prenda
    def zig(M,c0,c1,c2):
        for c,q in ((c0,M),(c1,M&((np.floor(xx)+np.floor(yy))%4<2)),(c2,M&((np.floor(xx)-np.floor(yy))%8==0))): I[q]=c
    # ---------------------------------------------------------------- cola
    def cola():
        pal=PAL[S['cola']]; w=b*4; T=(3.9 if gig else 3.3); P4={'down':[(8,44),(40,18),(52,20+w),(47,46+w)] if not gig else [(8,42),(46,16),(60,14+w),(52,46+w)],'left':[(8,46),(28,14),(58,16+w),(52,46+w)],'up':[(0,46),(10,12),(52,14),(48,48+w)]}[d]
        if d!='up' and not gig: P4=[(u*1.12,v) for u,v in P4]
        M=np.zeros((H,W),bool); c=np.full((H,W),2)
        for i in range(110):
            u=i/109; q=[(1-u)**3,3*u*(1-u)**2,3*u*u*(1-u),u**3]; px=X_(sum(a*p[0] for a,p in zip(q,P4)))+OX; py=Y_(sum(a*p[1] for a,p in zip(q,P4)))+OY; r=T+.8*((i//4)%2)*(u>.15)+(1.3*math.sin((u-.6)/.4*math.pi) if u>.6 else 0); r*=1 if u<.93 else (1-u)/.07+.12
            m=(XX-px)**2+(YY-py)**2<=r*r; M|=m; z_=((XX-px)*.6+(YY-py)*.75)/max(r,.5); c[m]=2; c[m&(z_<-.35)]=3; c[m&(z_>.35)]=1; c[m&(z_>.78)]=0
            if S['cola']=='lila': c[m&(z_<-.55)]=4
        t=np.zeros_like(I); 
        for q in range(5): t[M&(c==q)]=pal[q]
        return t,M
    inf=K=='inf'
    if d!='up' and not inf: t,M=cola(); I[M]=t[M]; A|=M; edge()
    # ---------------------------------------------------------------- piernas
    PT=AZU if gig else BLA9 if inf else PV9
    def pierna(sd,px,sube,ade):
        """sd: lado, px: x de la cadera, sube: altura del pie, ade: adelanto (perfil)"""
        a0=0; kx=px+sd*(3 if not lado else 0)-ade*.55; fx=px+sd*(5.5 if not lado else 0)-ade; up=sube*7
        # bota
        BO=BOT if K!='s9c' else LIMA; fr=(LIMA if K=='s9' else VG if gig else VER)
        V(fx+(-4.5 if lado else sd*1.5),4.2+up,10.5 if lado else 8.6,4.8,BO,al_=a0); M=pol([(fx-6.6,17+up),(fx+6.6,17+up),(fx+6,4+up),(fx-6,4+up)],BO,a0)
        if gig: rs=pol([(fx-2+(-2 if lado else 0),17+up),(fx+1.4+(-2 if lado else 0),17+up),(fx+2+(-5 if lado else sd),2+up),(fx-1.8+(-5 if lado else sd),2+up)],fr,a0,borde=False)
        elif not inf: ln([(fx+(-3 if lado else 0),17+up),(fx+(-5 if lado else sd),3+up)],PV9[1] if K=='s9c' else LIMA[3],1,None,a0)
        su=(np.abs(yy-Y_(0.6+up,a0))<1.1)&A&(np.abs(xx-X_(fx-(4 if lado else 0)))<13*s); I[su]=LIMA[3] if K=='s9' else BOT[3] if inf else (232,236,240)
        # pantalón ancho
        V(px+sd*1.2-ade*.2,36,13.8*fw,13.5,PT); V(kx,25+up*.5,13.4,11,PT)
        for q in ((-5,2),(1,-3),(5,3)): cur((kx+q[0]-3,31+up*.4),(kx+q[0],25+up*.5),(kx+q[0]+q[1],17+up*.6),PT[1],1,A)
        cur((kx-9,30+up*.4),(kx-7,23+up*.5),(kx-8,18+up*.6),PT[3],1,A)
        pu=pol([(fx-8.6,17.5+up),(fx+8.6,17.5+up),(fx+(8 if inf else 9.4),(8.5 if inf else 12)+up),(fx-(8 if inf else 9.4),(8.5 if inf else 12)+up)],DOR if gig else FAJ if inf else (LIMA if K=='s9' else BOT),a0)
        n=max(2,round(2.4*s)); 
        if gig: zig(bajo(pu,4),DOR[1],DOR[3],DOR[0])
        elif inf: I[pu&(np.floor(yy)%3==0)]=FAJ[1]
        else: zig(pu,LIMA[2] if K=='s9' else BOT[2],LIMA[1] if K=='s9' else BOT[1],LIMA[0] if K=='s9' else BOT[3]); I[bajo(pu,1)]=NEG[1]
    if lado:
        za=(6,13,13,8)[at] if at>=0 else dict(ma=10,kc=9,kf=14,gu=3,gt=11,gr=9,tp=0)[pose[:2]] if pose else 0
        pierna(1,1,le if anda else 0,-13*co if anda else -5-za); edge(1); pierna(-1,-1,ld if anda else 0,13*co if anda else 4+za)
    else:
        for sd,sb in ((-1,le),(1,ld)): pierna(sd,sd*12*(.95 if fem else 1),sb,0)
    edge()
    # ---------------------------------------------------------------- brazos
    ha=11.5 if not fem else 9.2; an=29.5 if not fem else 23.5
    def mano(u,v,r=1.0,sd=-1):
        pal=SK; V(u,v,9*r,8.4*r,pal)
        for i in range(4): V(u+(-5.4+i*3.6)*r,v-3.6*r,2.5*r,3.6*r,pal,borde=s>.8)
        V(u-sd*4.6*r,v+.4,4.2*r,2.5*r,pal,-sd*.4)
        if not gig and not inf:   # nudillos negros
            for i in range(4): V(u+(-5.4+i*3.6)*r,v-1.2*r,1.5,1.7,NEG,borde=False)
    def muneca(u0,v0,u1,v1,r):
        """muñequera: aros"""
        if inf: return
        n=5
        for i in range(n):
            t=i/(n-1); pal=(BOT if i%2==0 else MOR) if gig else (NEG if i%2==0 else BOT); V(u0+(u1-u0)*t,v0+(v1-v0)*t,r*(1.12 if i%2==0 else 1.02),1.9 if i%2==0 else 2.3,pal,borde=gig)
    def golpe(sd,frente=True):
        """brazo que pega: codo y puño en cada cuadro"""
        e=1 if not fem else .84
        if lado: (cu_,cv),(mu_,mv),r_={0:((13,64),(9,54),1.0),1:((-13,72),(-31,72),1.12),2:((-14,72),(-34,71),1.16),3:((-7,62),(-17,56),1.0)}[at]; h0=(1,75)
        elif esp: (cu_,cv),(mu_,mv),r_={0:((an+13,70),(an+18,82),1.0),1:((an+17,66),(an+30,52),1.1),2:((an+18,65),(an+32,49),1.14),3:((an+15,68),(an+22,64),1.0)}[at]; cu_*=sd; mu_*=sd; h0=(sd*an,74.5)
        else: (cu_,cv),(mu_,mv),r_={0:((an+7,63),(an+3,72),1.0),1:((an+1,66),(an-13,62),1.5),2:((an,65),(an-15,60),1.62),3:((an+4,60),(an+1,52),1.12)}[at]; cu_*=sd; mu_*=sd; h0=(sd*an,74.5)
        V((h0[0]+cu_)/2,(h0[1]+cv)/2,8.8*e,9.2*e,SK); V(cu_,cv,8.8*e,9*e,SK); V((cu_+mu_)/2,(cv+mv)/2,8.4*e*min(r_,1.2),8.4*e*min(r_,1.2),SK); V(*h0,ha,ha,SK)
        muneca(cu_*.4+mu_*.6,cv*.4+mv*.6,cu_*.12+mu_*.88,cv*.12+mv*.88,7.8*e*min(r_,1.25)); mano(mu_,mv,1.05*e*r_,-1 if lado else sd)
    def posado(sd):
        """brazo del Infinito en una pose"""
        (cu_,cv),(mu_,mv),r_=POSE[d][pose][0 if sd<0 else 1]; e=1 if not fem else .84
        if lado: h0=(1 if sd<0 else 3,75)
        else: h0=(sd*an,74.5); cu_=sd*(an+cu_); mu_=sd*(an+mu_)
        V((h0[0]+cu_)/2,(h0[1]+cv)/2,8.8*e,9.2*e,SK); V(cu_,cv,8.8*e,9*e,SK); V((cu_+mu_)/2,(cv+mv)/2,8.2*e*min(r_,1.2),8.2*e*min(r_,1.2),SK); V(*h0,ha,ha,SK); mano(mu_,mv,1.02*e*r_,-1 if lado else sd)
    def brazo(sd,sw=0,cap_=True):
        """sw: balanceo (perfil: adelante +; frente: sube)"""
        e=1 if not fem else .84
        if lado:
            hx0,hy0=1,75; cx_,cy_=2-sw*5,62; mx,my=-3-sw*15,47+abs(sw)*4; V(cx_,cy_,8.6*e,10.5*e,SK); V((cx_+mx)/2,(cy_+my)/2+1,8.2*e,9.5*e,SK); muneca((cx_*.4+mx*.6),(cy_*.4+my*.6)+2,mx,my+1,7.6*e); mano(mx-1,my-6,1.0*e,-1); V(hx0,hy0,ha,ha*.98,SK)
        else:
            cx_,cy_=sd*(an+4.5),61+sw*2; mx,my=sd*(an+8.5),45+sw*5; V(cx_,cy_,8.8*e,10.8*e,SK,sd*.12); V((cx_+mx)/2+sd*.5,(cy_+my)/2+1,8.4*e,9.6*e,SK); muneca((cx_*.42+mx*.58),(cy_*.42+my*.58)+1.5,mx,my,7.9*e); mano(mx+sd*.6,my-8.5,1.05*e,sd); V(sd*an,74.5,ha,ha,SK)
            cur((sd*an+sd*2,65),(sd*an+sd*6,62),(sd*an+sd*5,56),SK[1],1,A)
        return
    # ---------------------------------------------------------------- torso
    R=(lambda q:q) if not lado else (lambda q:q)
    if lado: 
        if pose: posado(1); edge(1)
        elif anda or at>=0: brazo(1,-co if anda else -.5); edge(1)
        w0=(.98 if not fem else .9)
        T=[(-6,88),(8,88),(14,82),(16*w0,72),(13,60),(9,48),(10,42),(-10,42),(-10,50),(-13,60),(-17*w0,69),(-14,80)]
    else:
        a=30 if not fem else 24; la=26 if not fem else 19; wa=17 if not fem else 12.5; hi_=17 if not fem else 17.5
        T=[(-8,90),(8,90),(17,85),(a,80),(a,72),(la,62),(wa,49),(hi_,42),(-hi_,42),(-wa,49),(-la,62),(-a,72),(-a,80),(-17,85)]
    M=pol(T,SK)
    if not esp:
        if lado:
            V(-8,70,10.5,8.8,SK,cut=M,borde=False); cur((-17,66),(-9,60),(1,64),SK[0],1,M)
            for v in (59,54,49): V(-8,v,4.4,3,SK,cut=M,borde=False); 
            for v in (56.5,51.5): ln([(-12,v),(-3,v)],SK[1],1,M)
            cur((0,60),(3,54),(-1,48),SK[1],1,M)
        else:
            for sd in (-1,1): V(sd*11*fw,71,12.4*fw,9.2,SK,cut=M,borde=False)
            for sd in (-1,1):
                for i,v in enumerate((60,55,50)): V(sd*4.7*fw,v,4.6*fw,2.9,SK,cut=M,borde=False,br=gig)
                cur((sd*1,64),(sd*11*fw,58.5),(sd*23*fw,66),SK[0],1,M); cur((sd*10*fw,60),(sd*9*fw,54),(sd*10*fw,48),SK[1],1,M); cur((sd*2,83),(sd*12*fw,85),(sd*20*fw,82),SK[1],1,M)
                if not fem or gig: 
                    for v in (61,57,53): cur((sd*13*fw,v),(sd*17*fw,v+1),(sd*20*fw,v+4),SK[1],1,M)
            ln([(0,79),(0,48)],SK[0] if gig else SK[1],1,M)
            for v in (57.5,52.5): ln([(-9*fw,v),(9*fw,v)],SK[1],1,M)
    else:
        for sd in (-1,1): V(sd*13*fw,74,11*fw,8.5,SK,cut=M,borde=False); V(sd*9*fw,60,8*fw,10,SK,sd*.2,cut=M,borde=False); cur((sd*3,82),(sd*18*fw,78),(sd*8,64),SK[1],1,M)
        ln([(0,84),(0,46)],SK[0],1,M)
    # ropa de arriba
    if inf:
        if fem:   # el pecho siempre tapado
            TP=M&(yy>Y_(79))&(yy<Y_(62)) if not esp else M&(yy>Y_(74))&(yy<Y_(65)); I[TP]=FAJ[2]; I[TP&(xx<48-9*s)]=FAJ[3]; I[TP&(xx>48+13*s)]=FAJ[1]
            if not esp:
                for c_ in ([-8] if lado else [-9,9]): I[TP&(((xx-X_(c_))/(8*s))**2+((yy-Y_(71.5))/(6.5*s))**2<.8)]=FAJ[3]; I[TP&(((xx-X_(c_-2))/(3*s))**2+((yy-Y_(74))/(2*s))**2<1)]=FAJ[4]
            I[bajo(TP,1)]=FAJ[1]; I[TP&~np.roll(TP,1,0)]=BLA9[3]
    elif not gig:
        esc=(np.abs(xx-X_(-9 if lado else 0))<np.clip((Y_(50)-yy)*(.62 if not fem else .42),0,99)) if not esp else np.zeros((H,W),bool)
        CH=M&~esc&(yy>Y_(87)); t=(xx-48)/(24*s); k=np.full((H,W),2); k[t<-.45]=3; k[t>.45]=1; k[t>.95]=0
        for q in range(4): I[CH&(k==q)]=VER[q]
        for q in ((-15,66,-9,52),(14,68,7,54),(-20,72,-15,60),(19,74,12,60)): ln([(q[0]*fw,q[1]),(q[2]*fw,q[3])],VER[1] if q[0]<0 else VER[0],1,CH)
        br=(dil(M&esc,2 if s>.66 else 2)&CH); I[br]=NEG[2]; I[br&(t<0)]=NEG[3]
        if fem and not esp:   # el pecho siempre tapado: top negro debajo
            TP=M&esc&(yy>Y_(78.5))&(yy<Y_(61)); I[TP]=NEG[2]; 
            for sd in (-1,1): I[TP&(((xx-X_((-9 if lado else sd*7)))/(6.5*s))**2+((yy-Y_(71))/(6*s))**2<.8)]=NEG[3]
            I[TP&~np.roll(TP,1,0)]=LIMA[2]; I[bajo(TP,1)]=LIMA[1]
    elif fem and not esp:      # SSJ 10 mujer: top morado
        TP=M&(yy>Y_(79))&(yy<Y_(61.5)); I[TP]=MOR[2]; cxs=[-8] if lado else [-10,10]
        for c_ in cxs: 
            e_=((xx-X_(c_))/9.5)**2+((yy-Y_(71))/8)**2; I[TP&(e_<.8)]=MOR[3]; I[TP&(((xx-X_(c_-2.5))/4)**2+((yy-Y_(74))/2.4)**2<1)]=MOR[4]
        if not lado: I[TP&(np.abs(xx-48)<1)]=MOR[1]
        I[bajo(TP,3)]=BOT[2]; I[TP&~np.roll(TP,2,0)]=DOR[2]
        for sd in ((-1,1) if not lado else (-1,)): ln([((-6 if lado else sd*13),79),((0 if lado else sd*15),87)],MOR[2],2,M)
    elif fem: 
        TP=M&(yy>Y_(73))&(yy<Y_(65)); I[TP]=MOR[2]; I[TP&(xx<48-10)]=MOR[3]; I[TP&(xx>48+12)]=MOR[1]; I[bajo(TP,2)]=BOT[2]
    # ---------------------------------------------------------------- faldón y cinturón
    vi=(b*1.6 if not anda else co*2.2)
    if inf:   # faja azul enrollada
        q=(11.8 if lado else 17.6*fw); c=pol([(-q,52.5),(q-(.8 if lado else 0),52.5),(q,42.5),(-q,42.5)],FAJ); I[c&(np.floor(yy)%3==0)]=FAJ[1]; I[c&~np.roll(c,1,0)]=FAJ[3]; I[bajo(c,1)]=FAJ[0]
    elif gig:
        if lado: pan=[[(-11,45),(1,45),(-1+vi,28),(-17+vi,30)],[(0,45),(11,45),(18+vi,29),(0+vi,27)]]
        elif esp: pan=[[(-18*fw,45),(18*fw,45),(24+vi,30),(8+vi,27),(-8+vi,27),(-24+vi,30)]]
        else: pan=[[(1,45),(18*fw,45),(26*fw+vi,28),(14+vi,31),(5+vi,25)],[(-18*fw,45),(-3,45),(-5+vi,29),(-15+vi,26),(-26*fw+vi,30)]]
        for i,p in enumerate(pan):
            m_=pol(p,VG); u0=sum(q[0] for q in p)/len(p)
            for q in (-7,-1,6): cur((u0*.7+q*.5,43),(u0+q*.8,38),(u0+q+vi*.8,33),VG[1],1,m_); 
            cur((u0-4,43),(u0-6,38),(u0-8+vi,34),VG[3],1,m_); zig(bajo(m_,4),DOR[1],DOR[3],DOR[0])
        if d=='down': pol([(-4,44),(1,44),(0+vi,29),(-7+vi,31)],NEG)
        c=pol([(-(11.5 if lado else 18.5*fw),49),((11 if lado else 18.5*fw),49),((11 if lado else 18.5*fw),43),(-(11.5 if lado else 18.5*fw),43)],CUE); I[c&~np.roll(c,1,0)]=CUE[4]; I[bajo(c,1)]=CUE[0]
        if not lado and not esp:
            for u in (11,15): ln([(u*fw,48.5),(u*fw,43.5)],DOR[2],2,c)
        if not esp: V(-9 if lado else 0,46,5 if lado else 8.4,5.4,NEG); V(-9 if lado else 0,46,3.4 if lado else 6.2,3.7,MOR); ln([(-3 if not lado else -10,47),(3 if not lado else -8,45)],MOR[4],1)
    else:
        if lado: p=[(-11.5,46),(11,46),(16+vi,32),(4+vi,29),(-15+vi,31)]
        else: p=[(-17.5*fw,46),(17.5*fw,46),(22*fw+vi,33),(12+vi,31),(0+vi*.6,26),(-12+vi,31),(-22*fw+vi,33)]
        m_=pol(p,VER)
        for q in (-13,-6,7,14): cur((q*.7,44),(q*.9,38),(q+vi*.7,33),VER[1],1,m_)
        for (u,v,r) in ((-12,39,4),(11,39,5.5)) if not lado else ((2,39,5),): 
            e_=(np.abs(xx-X_(u))/(r*s)+np.abs(yy-Y_(v))/(5*s)+.25*np.sin(xx*1.7))<1; I[e_&m_]=PV9[2]; I[e_&m_&(xx>X_(u))]=PV9[1]   # manchas oscuras
        zb=bajo(m_,4); zig(zb,VER[1],PV9[1],VER[0]); I[bajo(m_,2)]=NEG[2]
        if d=='down': ln([(0,45),(vi*.6,27)],NEG[2],2,m_)
        c=pol([(-(11.5 if lado else 17.5*fw),50),((11 if lado else 17.5*fw),50),((11 if lado else 18*fw),44),(-(11.5 if lado else 18*fw),44)],VER); I[c&(np.floor(xx/2)%3==0)]=NEG[2]; I[bajo(c,1)]=NEG[1]
        if not esp and K=='s9' or not esp: V(-9 if lado else 0,47,3.6 if lado else 5.4,5.2,NEG,br=False); V(-9 if lado else 0,47,2 if lado else 3.2,3,GRIS)
    pega=-1 if not esp else 1
    if pose:
        if lado: posado(-1) if pose[:2] !='tp' else None
        elif pose=='tp0': posado(-1)
        else:
            for sd in ((-1,1) if pose not in ('ma0','ma2') else (1,-1)): posado(sd)
        if not lado:
            for sd in (-1,1): V(sd*13*fw,83,8.5*fw,4.6,SK,sd*.42)
    elif lado: golpe(-1) if at>=0 else brazo(-1,co if anda else b*.06)
    if not lado and not pose:
        for sd in (-1,1):
            if at>=0 and sd==pega and esp: golpe(sd)
            elif at<0 or sd!=pega: brazo(sd,(sd*co if anda else b*.25))
        if inf:
            for sd in (-1,1): V(sd*13*fw,83,8.5*fw,4.6,SK,sd*.42)
        elif not gig:    # sisa del chaleco sobre el hombro
            for sd in (-1,1):
                m_=pol([(sd*13*fw,87),(sd*(an-3),84.5),(sd*(an+1),76),(sd*(an-6),70),(sd*15*fw,74)],VER,luz=.25*sd,cut=A); I[m_&~(np.roll(m_,sd*2,1)&m_)&(yy>Y_(84))]=NEG[2] if sd<0 else NEG[2]
        # trapecios
        else:
            for sd in (-1,1): V(sd*14*fw,83.5,9.5*fw,5.2,SK,sd*.42)
    if gig or inf: V(0 if not lado else 1,88,(8 if gig else 6.5)*fw,6,SK,borde=False)
    if at>=0 and d=='down': golpe(pega)
    edge()
    if gig and not esp:   # cicatrices (sin sangre)
        for u,v,x in ((-13,75,3),(9,69,-3),(16,63,2)) if not lado else ((-9,73,2),): ln([(u,v),(u+x,v-5)],GRIS[1],1,A)
    if d=='up' and not inf: t,m_=cola(); o=dil(m_,2); I[o]=OUT; A|=o; I[m_]=t[m_]; A|=m_
    # ---------------------------------------------------------------- cabeza del motor y pelo
    dyh=round(Y_(89)-52.5); B=body(g,'s7',d,'idle0'); HD=np.zeros((96,96),bool); HD[:54]=B[:54,:,3]>0; C_=B[...,:3].astype(int)
    esrc=np.zeros((96,96),bool); 
    ojo=[(B[...,:3]==q).all(-1)&(B[...,3]>0) for q in SRC]; 
    for m_ in ojo: esrc|=m_
    if gig:
        sk_=HD&~esrc&(C_[...,0]-C_[...,2]>35)&(C_[...,0]>110); L_=C_.sum(-1)
        for lo,hi__,c in ((0,420,1),(420,560,2),(560,800,3)): B[sk_&(L_>=lo)&(L_<hi__),:3]=GRIS[c]
    for m_,c in zip(ojo,S['ojos']): B[m_,:3]=hx(c)
    if not esp:
        W_=(B[...,:3]==(255,255,255)).all(-1)&HD
        if gig: B[W_,:3]=(255,170,176)
        ce=NEG[1] if not gig and not inf else (40,36,56) if gig else (74,42,18)
        if d=='down':
            for q in range(7): B[36+q//2,38+q,:3]=ce; B[37+q//2,38+q,:3]=ce; B[36+q//2,59-q,:3]=ce; B[37+q//2,59-q,:3]=ce
        else:
            for q in range(6): B[38-q//2,34+q,:3]=ce
        if not gig and not inf:    # marcas negras de la cara
            for (x,y) in ([(39,50),(57,50)] if d=='down' else [(42,50)]): B[y-1:y+3,x:x+2,:3]=NEG[1]; B[y-1,x,:3]=NEG[3]
        if K=='s9c' and d=='down': B[48:52,44:52,:3]=(92,28,34); B[49:51,45:51,:3]=(244,244,250)
    ys,xs=np.where(HD); yt=np.clip(ys+OY+dyh,0,H-1); I[yt,xs+OX]=B[ys,xs,:3]; A[yt,xs+OX]=True
    if inf:
        if pose and pose[:2]=='gr' and not esp:      # boca abierta del grito
            x0,x1=(41,55) if d=='down' else (33,40); q=4 if pose=='gr0' else 6
            for y in range(46,47+q):
                for x in range(x0+(y in(46,46+q))*2,x1-(y in(46,46+q))*(2 if d=='down' else 1)):
                    if B[y,x,3]: I[y+OY+dyh,x+OX]=(70,14,22) if y<46+q-1 else (150,48,56); 
                    if B[y,x,3] and y==47 and x0+2<=x<x1-2: I[y+OY+dyh,x+OX]=(244,246,250)
        if pose in ('tp0','gu0','gu1'):      # los brazos en alto, sueltos: el juego los pone por delante del pelo
            I0,A0=I.copy(),A.copy(); A[:]=False
            for sd in ((-1,) if lado else (1,) if pose=='tp0' else (-1,1)): posado(sd)
            n_=A.copy(); o=dil(n_,2)&~n_; I[o]=OUT; mus.sobre=(I.copy(),(n_|o)&(yy<Y_(80))); I,A=I0,A0
            I0,A0=I.copy(),A.copy(); A[:]=False; posado(1 if not lado else -1); n_=A.copy(); A|=A0; q=A0&~n_; I[q]=I0[q]; o=dil(n_)&~n_&(yy<Y_(78)); I[o]=OUT; A|=o
        return I,A,dyh
    if d=='up':
        L=[((96-q[0][0],q[0][1]),(96-q[1][0],q[1][1]),q[2],-q[3],*q[4:]) for q in H9[S['pelo']]['a']+H9[S['pelo']]['b']]
        if K=='s9c': L+=[((48,44),(48,108),22,0,'lila'),((41,42),(32,96),16,-2,'lila'),((55,42),(64,96),16,2,'lila')]+[((40,26),(35,50),12,-2),((56,26),(61,50),12,2),((48,24),(48,58),14,0)]
        elif K=='s9': L+=[((40,38),(33,62),12,-2),((56,38),(63,62),12,2),((48,38),(48,66),14,0)]
        else: L+=[((41,36),(37,54),9,-1),((55,36),(59,54),9,1),((48,36),(48,57),11,0)]
        hs=dict(b=L,f=[],a=[])
    else: hs=(H9 if d=='down' else L9)[S['pelo']]
    pal=PAL[S['pp']]; hi=np.zeros_like(I); hA=np.zeros_like(A)
    def dr(L,I_,A_,amp=1.):
        for i,q in enumerate(L):
            p_=q[4] if len(q)>4 else S['pp']; j=1.5*math.sin(f*math.pi/4+i*1.3)*amp; mech(I_,A_,(q[0][0],q[0][1]+dyh),(q[1][0]+j*.5+(1.5*co if anda and q[1][1]>50 else 0),q[1][1]+dyh+j),q[2],PAL[p_],q[3],p_=='lila')
    # melena por detrás del cuerpo
    at=hs.get('a',[])+([(*q,) for q in FM9['down']] if fem and d=='down' and K!='s9c' else [])
    if at and d=='down':
        ti=np.zeros_like(I); ta=np.zeros_like(A); dr(at,ti,ta); o=dil(ta,2)&~ta; ti[o]=OUT; ta|=o; q=ta&~A; I[q]=ti[q]; A|=ta
    if fem and lado and K!='s9c': dr(FM9['left'],hi,hA)
    if fem and esp and K!='s9c': dr([((40,42),(28,86),15,-3),((56,42),(68,86),15,3),((48,44),(48,96),19,0)],hi,hA)
    y_=yy-dyh; al_=hs.get('frente')
    if d=='down': cap(hi,hA,48,37+dyh,16.2,16.5,pal,(y_<(27 if al_ else 29)+((xx-48)/16)**2*6))
    elif lado: cap(hi,hA,47,37+dyh,16,16.5,pal,(y_<(27 if al_ else 30))&(xx>(35 if al_ else 0))|(xx>48+(y_-31)*.18)&(y_<50))
    else: cap(hi,hA,48,38+dyh,16.5,17,pal)
    dr(hs['b'],hi,hA)
    if d=='down': hA&=~((np.abs(xx-48)<14.2)&(y_>34+np.abs(xx-48)*.12)&(y_<60))
    dr(hs['f'],hi,hA,.5)
    o1=dil(hA)&~hA; o2=dil(hA,2)&~hA; cara=(np.abs(xx-48)<14)&(y_>22)&(y_<54); b_=A&cara; I[o1&b_]=pal[0]; q=o2&~b_; I[q]=OUT; A|=q; I[hA]=hi[hA]; A|=hA
    return I,A,dyh
def celda10(g,nom,d='down',f=0,N=8,bg=None,au=True,anda=False):
    S=FORMAS[nom]; I=np.array(bg,float).copy()
    if au:
        L=aura(S['aura'],f,N,1.16 if S['k']!='s10' else 1.34,nom); a=L[...,3:]; I=I*(1-a)+L[...,:3]*a
    s,al,dy=mus(g,nom,d,f,anda); m=((XX-48-OX)/(20+14*(S['k']=='s10')))**2+((YY-110-OY)/4)**2<=1; I[m]*=.6
    I[al]=s[al]
    if S['k']=='s10' and d!='up':   # brillo rojo de los ojos
        for ex in ((41.5,55.5) if d=='down' else (37.5,)):
            p_=.8+.2*math.sin(f*math.pi/4); q=np.exp(-(((XX-OX-ex)/7)**2+((YY-OY-43-dy)/3.2)**2))*.75*p_+np.exp(-(((XX-OX-ex)/17)**2+((YY-OY-43-dy)/1.1)**2))*.55*p_; I+=(np.array([255,40,60.])-I)*np.clip(q,0,.9)[...,None]*np.array([1,.75,.75])
    if S['ray'] and au: J=I.copy(); rayos(I,S['ray'],f,S['rc'],nom+g+d); I[al]=J[al]
    return I.clip(0,255).astype(np.uint8)

# ---------------------------------------------------------------- datos del juego
def brillo(I,al,d,f,dy):
    """brillo rojo de los ojos del SSJ 10, en escalones; devuelve RGBA"""
    R=np.zeros((H,W,4),np.uint8); R[al,:3]=I[al]; R[al,3]=255
    if d=='up': return R
    q=np.zeros((H,W))
    for ex in ((41.5,55.5) if d=='down' else (37.5,)): q=np.maximum(q,np.maximum(np.exp(-(((XX-OX-ex)/7)**2+((YY-OY-43-dy)/3.2)**2))*.72,np.exp(-(((XX-OX-ex)/17)**2+((YY-OY-43-dy)/1.3)**2))*.62))
    q=np.floor(q*5+.35)/5; m=al&(q>0); c=I[m].astype(float); R[m,:3]=((c+(np.array([255,40,60.])-c)*q[m][:,None])//6*6).clip(0,255); o=~al&(q>0); R[o]=(255,56,76,0); R[o,3]=(q[o]*200).astype(np.uint8); return R
def capas9(g,nom,d,f):
    """pelo (detrás y delante) y cola para el cuerpo del jugador: mismas capas que capas.py"""
    S=FORMAS[nom]; N=lambda:(np.zeros((H,W,3),np.uint8),np.zeros((H,W),bool)); bi,ba=N(); hi,ha=N(); ti,ta=N(); xx=XX-OX; yy=YY-OY; pal=PAL[S['pp']]; K=S['k']; fem=g=='f'
    def edge(I,A): o=dil(A,2)&~A; I[o]=OUT; A|=o
    def dr(L,I_,A_,amp=1.):
        for i,q in enumerate(L):
            p_=q[4] if len(q)>4 else S['pp']; j=1.5*math.sin(f*math.pi/4+i*1.3)*amp; mech(I_,A_,q[0],(q[1][0]+j*.5,q[1][1]+j),q[2],PAL[p_],q[3],p_=='lila')
    old=PAL['piel']; PAL['piel']=PAL[S['cola']]; tail(ti,ta,d,f); edge(ti,ta); PAL['piel']=old
    if d=='up':
        L=[((96-q[0][0],q[0][1]),(96-q[1][0],q[1][1]),q[2],-q[3],*q[4:]) for q in H9[S['pelo']]['a']+H9[S['pelo']]['b']]
        if K=='s9c': L+=[((48,44),(48,104),22,0,'lila'),((41,42),(34,93),16,-2,'lila'),((55,42),(62,93),16,2,'lila')]+[((40,26),(35,50),12,-2),((56,26),(61,50),12,2),((48,24),(48,58),14,0)]
        else: L+=[((40,38),(33,62),12,-2),((56,38),(63,62),12,2),((48,38),(48,66),14,0)]
        if fem and K!='s9c': L+=[((40,42),(30,80),15,-3),((56,42),(66,80),15,3),((48,44),(48,88),19,0)]
        hs=dict(b=L,f=[],a=[])
    else: hs=(H9 if d=='down' else L9)[S['pelo']]
    if d=='down': dr(hs.get('a',[])+(FM9['down'] if fem and K!='s9c' else []),bi,ba); edge(bi,ba)
    if fem and d=='left' and K!='s9c': dr(FM9['left'],hi,ha)
    if d=='down': cap(hi,ha,48,37,16.2,16.5,pal,(yy<29+((xx-48)/16)**2*6))
    elif d=='left': cap(hi,ha,47,37,16,16.5,pal,(yy<30)|(xx>48+(yy-31)*.18)&(yy<50))
    else: cap(hi,ha,48,38,16.5,17,pal)
    dr(hs['b'],hi,ha)
    if d=='down': ha&=~((np.abs(xx-48)<14.2)&(yy>34+np.abs(xx-48)*.12)&(yy<60))
    dr(hs['f'],hi,ha,.5)
    B=body(g,'s7',d,'idle0'); al=ba.copy(); al[OY:OY+96,OX:OX+96]|=B[...,3]>0; face=np.zeros_like(al); face[OY+22:OY+54,OX+34:OX+62]=True; b_=al&face
    o1=dil(ha)&~ha; o2=dil(ha,2)&~ha; q=o2&~b_; hi[o1&b_]=pal[0]; hi[q]=OUT; return (bi,ba),(hi,ha|q|(o1&b_)),(ti,ta)
