"""Dibujo de las formas del Linaje Estelar a 2x sobre el cuerpo del motor (lo usa linaje.py)."""
import numpy as np, math, random, sys
from PIL import Image, ImageDraw, ImageFont
import os
D=os.path.join(sys.argv[1] if len(sys.argv)>1 else '.','')
W,H,OX,OY=168,164,36,48      # lienzo por personaje; cuerpo 96x96 pegado en (OX,OY)
YY,XX=np.mgrid[0:H,0:W].astype(float); XX+=.5; YY+=.5
hx=lambda s:tuple(int(s[i:i+2],16) for i in (1,3,5))
PAL={k:[hx(c) for c in v] for k,v in dict(
 negro=['#0c0b14','#1a1926','#2a2a3c','#43455e','#6c708e'], oro=['#8a5206','#d08c14','#f6c526','#ffe35c','#fff9c0'],
 oro3=['#7e4a04','#c07c0c','#ecb41c','#ffd84c','#fff4ac'], rojo=['#5a0820','#98122e','#d02444','#f04c5c','#ff9a92'],
 azul=['#0a4a8a','#147ec8','#28b4f0','#6cdcff','#d4faff'], signo=['#12121e','#24263a','#3e4260','#767c9e','#c8cee4'],
 plata=['#5a6078','#949cb4','#c8cee0','#eceff8','#ffffff'], piel=['#7c1420','#a82030','#cc3844','#e0605c','#f08c80']).items()}
OUT=(18,12,16)
def dil(m,n=1):
    for _ in range(n):
        q=m.copy(); q[1:]|=m[:-1]; q[:-1]|=m[1:]; q[:,1:]|=m[:,:-1]; q[:,:-1]|=m[:,1:]; m=q
    return m
def spike(img,al,b,t,w,pal,bend=0,k=.85,hl=True,glow=False):
    """mechón: de b a t, ancho w, curvado; luz arriba a la izquierda"""
    bx,by=b[0]+OX,b[1]+OY; tx,ty=t[0]+OX,t[1]+OY; dx,dy=tx-bx,ty-by; L=math.hypot(dx,dy) or 1; nx,ny=-dy/L,dx/L
    cx,cy=(bx+tx)/2+nx*bend,(by+ty)/2+ny*bend; best=np.full((H,W),1e9); T=np.zeros((H,W)); S=np.zeros((H,W)); LX=np.zeros((H,W))
    for i in range(61):
        u=i/60; px=(1-u)**2*bx+2*u*(1-u)*cx+u*u*tx; py=(1-u)**2*by+2*u*(1-u)*cy+u*u*ty
        gx=2*(1-u)*(cx-bx)+2*u*(tx-cx); gy=2*(1-u)*(cy-by)+2*u*(ty-cy); g=math.hypot(gx,gy) or 1; d=np.hypot(XX-px,YY-py); m=d<best
        best[m]=d[m]; T[m]=u; s=((XX-px)*-gy+(YY-py)*gx)/g; S[m]=s[m]; LX[m]=(-(-gy/g)*.75-(gx/g)*.66)
    hw=np.maximum(w/2*(1-T)**k,.55); M=best<=hw; M&=~((T>=1)&(best>.8)); sh=np.clip(S/hw,-1,1)*LX
    br=dil(M)&~M&al; img[br]=pal[0]
    c=np.full((H,W),2); c[sh>.28]=3; c[sh<-.35]=1; c[(sh<-.8)&(hw>2)]=0
    if hl: c[(sh>.45)&(sh<.95)&(T>.12)&(T<.55)]=4
    for q in range(5): img[M&(c==q)]=pal[q]
    al|=M
def cap(img,al,cx,cy,rx,ry,pal,cut=None):
    d=((XX-OX-cx)/rx)**2+((YY-OY-cy)/ry)**2; M=d<=1
    if cut is not None: M&=cut
    l=(XX-OX-cx)/rx*.6+(YY-OY-cy)/ry*.7; c=np.full((H,W),2); c[l<-.35]=3; c[l>.3]=1
    for q in (1,2,3): img[M&(c==q)]=pal[q]
    al|=M
# ---------------------------------------------------------------- peinados: listas (base, punta, ancho, curva)
F=dict(  # de frente: 'a' = detrás del cuerpo, 'b' = delante
 base=dict(b=[((60,41),(79,45),9,2),((37,41),(17,45),9,-2),((60,37),(84,31),13,3),((37,37),(11,31),13,-3),((58,31),(80,13),15,3),((39,31),(14,14),15,-4),((53,27),(62,1),16,4),((44,28),(33,-3),17,-4)],
   f=[((37,28),(31,48),8,3),((60,28),(66,48),8,-3),((42,26),(37,39),8,2),((54,26),(60,39),8,-2),((51,25),(53,39),8,-1),((46,25),(47,44),8,1)]),
 ss1=dict(b=[((60,42),(76,33),9,2),((37,42),(20,33),9,-2),((61,37),(82,17),13,3),((36,37),(14,17),13,-3),((58,31),(74,-1),15,4),((39,31),(22,-2),15,-4),((53,28),(61,-14),16,3),((43,28),(36,-13),16,-3),((48,29),(49,-20),16,0)],
   f=[((37,29),(33,43),6,1),((59,29),(63,43),6,-1),((43,25),(36,38),8,3),((54,25),(61,38),8,-3),((49,25),(48,37),7,0)]),
 ss2=dict(b=[((61,42),(78,28),8,1),((36,42),(18,28),8,-1),((61,36),(83,8),12,2),((36,36),(13,8),12,-2),((58,31),(75,-12),13,3),((39,31),(21,-12),13,-3),((53,28),(63,-25),14,2),((43,28),(34,-25),14,-2),((48,29),(49,-32),15,0)],
   f=[((37,28),(34,41),5,0),((59,28),(62,41),5,0),((51,24),(48,43),7,3)]),
 ss3=dict(a=[((40,40),(6,84),22,-9),((56,40),(90,84),22,9),((38,46),(16,98),20,-6),((58,46),(80,98),20,6),((48,46),(32,102),18,-2),((48,46),(66,102),18,2),((38,34),(0,66),18,-9),((58,34),(96,66),18,9)],
   b=[((61,42),(84,52),11,4),((36,42),(12,52),11,-4),((61,34),(86,28),14,5),((36,34),(10,28),14,-5),((57,29),(76,4),15,4),((40,29),(20,4),15,-4),((48,28),(55,-9),17,3),((45,28),(38,-6),14,-2)],
   f=[((37,27),(32,46),6,2),((59,27),(64,46),6,-2),((45,24),(36,37),7,3),((52,24),(61,37),7,-3)]),
 ss4=dict(a=[((40,42),(12,76),18,-7),((56,42),(84,76),18,7),((40,46),(24,84),16,-4),((56,46),(72,84),16,4)],
   b=[((61,42),(82,58),12,4),((36,42),(14,58),12,-4),((61,37),(90,34),15,5),((36,37),(5,34),15,-5),((58,30),(83,6),16,5),((39,30),(13,6),16,-5),((53,28),(65,-13),16,4),((44,28),(32,-15),17,-4)],
   f=[((36,28),(29,60),9,3),((60,28),(67,60),9,-3),((43,25),(35,38),8,3),((54,25),(62,38),8,-3),((49,25),(48,39),7,0)]))
SD=dict( # de perfil, mirando a la izquierda
 base=dict(b=[((56,44),(76,54),11,3),((57,38),(88,42),14,4),((55,32),(86,20),16,5),((49,29),(72,2),17,5),((43,29),(48,-4),15,3)],f=[((51,32),(47,48),10,1),((45,27),(42,39),8,1),((40,26),(33,38),8,1)]),
 ss1=dict(b=[((56,43),(74,40),10,3),((57,38),(84,22),14,4),((54,32),(78,2),16,5),((49,29),(64,-15),16,4),((43,29),(47,-18),15,2),((38,30),(33,-6),11,-1)],f=[((51,32),(48,46),9,1),((45,27),(42,38),8,1),((39,27),(31,37),8,1)]),
 ss2=dict(b=[((56,43),(77,36),9,2),((57,38),(87,14),13,3),((54,32),(79,-10),14,4),((49,29),(64,-26),15,3),((43,29),(46,-31),14,1),((38,30),(31,-14),10,-1)],f=[((51,32),(48,44),8,0),((41,26),(31,39),7,-2)]),
 ss3=dict(a=[],b=[((54,48),(66,100),20,5),((56,44),(80,94),22,7),((57,38),(92,76),22,9),((56,33),(94,50),18,8),((54,30),(86,18),16,6),((48,28),(66,-3),16,5),((42,29),(45,-9),14,2)],f=[((51,32),(47,50),10,1),((43,26),(36,37),8,1),((38,27),(31,37),7,1)]),
 ss4=dict(b=[((54,46),(66,82),18,4),((56,42),(82,70),18,6),((57,37),(93,46),17,6),((55,31),(88,16),17,6),((49,28),(70,-8),17,5),((42,29),(43,-14),14,2)],f=[((50,31),(46,60),10,2),((44,26),(41,39),9,1),((39,27),(31,38),8,1)]))
def back(k):  # de espaldas: los mismos mechones, y los de abajo tapan la nuca
    b=list(F[k].get('a',[]))+list(F[k]['b']); mir=lambda q:((96-q[0][0],q[0][1]),(96-q[1][0],q[1][1]),q[2],-q[3])
    e=[((40,40),(33,58),12,-2),((56,40),(63,58),12,2),((48,40),(48,60),13,0)] if k in('base','ss1') else [((40,40),(34,54),11,-2),((56,40),(62,54),11,2),((48,40),(48,57),12,0)] if k=='ss2' else [((48,44),(48,88 if k=='ss4' else 104),20,0)]
    return dict(b=[mir(q) for q in b]+e)
# mechones largos extra de la versión mujer
FEM=dict(down=[((44,44),(38,86),16,-3),((52,44),(58,86),16,3),((38,42),(26,80),14,-4),((58,42),(70,80),14,4),((36,40),(20,68),11,-3),((60,40),(76,68),11,3)],left=[((52,42),(58,86),15,4),((55,42),(70,80),16,5),((57,40),(78,68),13,4)],up=[((37,42),(24,70),13,-3),((59,42),(72,70),13,3),((40,44),(31,80),15,-2),((56,44),(65,80),15,2),((48,44),(48,86),18,0)])
FORM=[ # nombre, peinado, color, ojos, ropa, aura (capas), rayos, ajuste
 ('Normal','base','negro',None,'gi',None,0),
 ('SSJ 1','ss1','oro','turq','gi',['#ffb400','#ffe04a','#fffbd0'],0),
 ('SSJ 2','ss2','oro','turq','gi',['#ffb400','#ffe04a','#fffbd0'],5),
 ('SSJ 3','ss3','oro3','turq','gi',['#ffa200','#ffd43a','#fff8c4'],8),
 ('SSJ 4','ss4','negro','dor','fur',['#c81428','#ff7a28','#ffe08a'],0),
 ('SSJ GOD','base','rojo','rojo','gi',['#d81c1c','#ff7a30','#ffe0a0'],0),
 ('SSJ BLUE','ss1','azul','azul','gi',['#0c6ce8','#3cc4ff','#dcfaff'],0),
 ('ULTRA INSTINTO','base','signo','plata','bare',['#6a4ad8','#6cb4ff','#f4f6ff'],0),
 ('U. I. DOMINADO','base','plata','plata','bare',['#8a7cf0','#b8d8ff','#ffffff'],2)]
EYE=dict(turq=None,dor=('#7a4a00','#5a2a00','#f0b818','#ffe88a'),rojo=('#7a0a1c','#4a0814','#e02c44','#ff9a92'),azul=('#0a4a9a','#0a2c5a','#1c94f0','#a0e4ff'),plata=('#5a6078','#2c3044','#a8b0c8','#ffffff'),neg=('#1a1622','#0c0a12','#2c2634','#5a5268'))
SRC=[hx(c) for c in ('#0c5854','#13353a','#18b0a8','#74cfca')]
def body(g,lk,d,an): return np.array(Image.open(f'{D}{g}_{lk}_{d}_{an}.png').convert('RGBA'))
def tail(img,al,d,f):
    pal=PAL['piel']; s=math.sin(f*math.pi/4)*3; P={'down':[(54,74),(72,86),(84,70+s),(80,52+s)],'left':[(56,72),(72,88),(88,74+s),(84,54+s)],'up':[(48,72),(54,92),(80,88),(86,58+s)]}[d]
    pts=[]; 
    for i in range(80):
        u=i/79; q=[(1-u)**3,3*u*(1-u)**2,3*u*u*(1-u),u**3]; pts.append((sum(a*p[0] for a,p in zip(q,P))+OX,sum(a*p[1] for a,p in zip(q,P))+OY,3.6 if u<.8 else 4.2-abs(u-.88)*12*(u>.88)))
    M=np.zeros((H,W),bool); c=np.full((H,W),2)
    for i,(x,y,r) in enumerate(pts):
        r=max(r+(.7 if (i//4)%2 else 0),1.2); m=(XX-x)**2+(YY-y)**2<=r*r; M|=m; q=(XX-x)*.6+(YY-y)*.75; c[m]=2; c[m&(q<-r*.35)]=3; c[m&(q>r*.4)]=1; c[m&(q>r*.75)]=0
    for q in range(4): img[M&(c==q)]=pal[q]
    al|=M
def sprite(g,fm,d='down',an='idle0',f=0):
    n,hk,pk,ey,lk,_,_=fm; pal=PAL[pk]; B=body(g,lk,d,an); dy=body(g,lk,d,'idle0')
    # rebote de la cabeza en ese fotograma
    top=lambda a:int(np.argmax(a[...,3].any(1))); by=top(B)-top(dy); img=np.zeros((H,W,3),np.uint8); al=np.zeros((H,W),bool)
    hs={'down':F,'left':SD}.get(d,{}).get(hk) or back(hk); sw=math.sin(f*math.pi/4)
    def dr(L,I,A,amp=1.0):
        for i,(b,t,w,c) in enumerate(L):
            jy=(1.6 if pk!='negro' else .7)*math.sin(f*math.pi/4+i*1.3)*amp; spike(I,A,(b[0],b[1]+by),(t[0]+jy*.5,t[1]+by+jy),w,pal,c)
    def edge(I,A):
        o=dil(A,2)&~A; I[o]=OUT; A|=o
    if hk in('ss3','ss4') and d=='down': dr(hs['a'],img,al); edge(img,al)
    if g=='f' and d=='down' and hk not in('ss3','ss4'): dr(FEM['down'],img,al); edge(img,al)
    if lk=='fur' and d!='up': ti=np.zeros_like(img); ta=np.zeros_like(al); tail(ti,ta,d,f); edge(ti,ta); img[ta]=ti[ta]; al|=ta
    # cuerpo
    BB=B.copy(); E=EYE['neg'] if ey is None else EYE[ey]
    if E:
        for s,t in zip(SRC,E): BB[(BB[...,:3]==s).all(-1)&(BB[...,3]>0),:3]=hx(t)
    if lk=='fur' and d!='up':   # ojeras rojas del SSJ4: rodean el ojo y se alargan hacia fuera
        R,R2=hx('#c02034'),hx('#8a1024'); y0=40+by
        for (x0,x1,o) in ([(40,43,-1),(54,57,1)] if d=='down' else [(36,39,1)]):
            for y in range(y0-2,y0+10):
                for x in range(x0-3,x1+4):
                    if BB[y,x,3] and (abs(BB[y,x,:3].astype(int)-(222,166,132)).sum()<70):
                        out=(x<x0) if o<0 else (x>x1); inn=(x>x1) if o<0 else (x<x0); dd=(x0-x) if x<x0 else (x-x1) if x>x1 else 0
                        if (dd==0) or (out and dd<=2) or (inn and dd<=1 and y0<=y<y0+8) or (out and dd==3 and y<y0+3): BB[y,x,:3]=R2 if (y<y0 or dd==(2 if out else 1)) else R
    if hk=='ss3' and d!='up':   # sin cejas y con el arco marcado
        sk=(222,166,132)
        for y in range(38,42):
            for x in range(96):
                if tuple(BB[y+by,x,:3])==(26,18,32) and y<40 : BB[y+by,x,:3]=sk
        for (a,b) in ([(39,45),(53,59)] if d=='down' else [(35,40)]): BB[36+by:38+by,a:b,:3]=(196,134,104)
    m=BB[...,3]>0; sub=img[OY:OY+96,OX:OX+96]; sub[m]=BB[m][:,:3]; al[OY:OY+96,OX:OX+96]|=m
    if d=='down' and lk!='gi' and g=='m': pass
    # pelo delante
    hi=np.zeros_like(img); ha=np.zeros_like(al); yy=YY-OY-by; xx=XX-OX
    if g=='f' and d!='down' : dr(FEM[d],hi,ha)
    if d=='down': cap(hi,ha,48,37+by,16.2,16.5,pal,(yy<31+((xx-48)/16)**2*4))
    elif d=='left': cap(hi,ha,47,37+by,16,16.5,pal,(yy<31)|(xx>47+(yy-31)*.18)&(yy<50))
    else: cap(hi,ha,48,38+by,16.5,17,pal)
    dr(hs['b'],hi,ha)
    if d=='down': ha&=~((np.abs(xx-48)<14.2)&(yy>36.5+np.abs(xx-48)*.12)&(yy<60))
    if d=='up':
        dr(hs['b'][-3:],hi,ha)
        for q in ([((40,30),(37,48),9,-1),((56,30),(59,48),9,1),((48,27),(48,50),10,0)]): dr([q],hi,ha)
    else: dr(hs['f'],hi,ha,.5)
    # el contorno no tapa la cara: solo 1 px fino sobre la piel
    o1=dil(ha)&~ha; o2=dil(ha,2)&~ha; face=np.zeros_like(al); face[OY+22+by:OY+54+by,OX+34:OX+62]=True; body_=al&face
    img[o1&body_]=pal[0] if pk!='plata' else (92,84,104); q=o2&~body_; img[q]=OUT; al|=q; img[ha]=hi[ha]; al|=ha
    return img,al
def rng(*a): return random.Random('-'.join(map(str,a)))
def aura(cols,f,N,big=1.0,seed=0):
    """llama de lenguas afiladas hacia arriba, en 3 capas"""
    out=np.zeros((H,W,4),float); cx,cy=48+OX,54+OY; r=rng(seed); K=26; ph=[r.random() for _ in range(K)]
    for li,(col,sc,a) in enumerate(zip(cols,(1.0,.84,.68),(.62,.70,.62))):
        M=((XX-cx)/(37*sc*big))**2+((YY-cy-4)/(46*sc*big))**2<=1
        for i in range(K):
            th=math.pi*(-.5+2*(i+.5)/K); c,s=math.cos(th),math.sin(th); u=((f/N)+ph[i])%1; ln=(10+16*max(0,-s)+5*abs(c))*(.45+.75*math.sin(math.pi*u))*sc
            bx,by=cx+c*35*sc*big,cy+4+s*44*sc*big; tx=bx+c*ln*.55; ty=by-ln*(1.05 if s<.6 else .55)+max(0,s)*4; w=(15-4*u)*sc
            dx,dy=tx-bx,ty-by; L=math.hypot(dx,dy) or 1; t=((XX-bx)*dx+(YY-by)*dy)/L/L; s_=abs((XX-bx)*-dy+(YY-by)*dx)/L; M|=(t>=-.25)&(t<=1)&(s_<=w/2*(1-np.clip(t,0,1))**.9)
        gx=(XX//2)*2; gy=(YY//2)*2; M=M[(gy).astype(int),(gx).astype(int)]
        rgb=np.array(hx(col),float); out[M,:3]=out[M,:3]*(1-a)+rgb*a if li else rgb; out[M,3]=np.maximum(out[M,3],a)
        # borde brillante de cada capa
        e=M&~np.roll(M,2,0); out[e,:3]=out[e,:3]*.5+np.array(hx(cols[2]))*.5
    # chispas que suben
    for i in range(12):
        u=((f/N)+r.random())%1; x=cx+(r.random()-.5)*86; y=cy+40-u*96; x,y=int(x)//2*2,int(y)//2*2
        if 0<=x<W-2 and 0<=y<H-2: out[y:y+2,x:x+2]=(*hx(cols[2]),.95*(1-u*.5))
    return out
def rayos(img,n,f,col=('#2c8cff','#e4fbff'),seed=0):
    r=rng('ray',seed,f//2)
    for _ in range(n*2):
        a=r.random()*2*math.pi; x,y=48+OX+math.cos(a)*(20+r.random()*18),54+OY+math.sin(a)*(24+r.random()*18); pts=[(x,y)]; dr=r.random()*6.28
        for _ in range(r.randint(3,5)): dr+=(r.random()-.5)*2.6; l=5+r.random()*7; x+=math.cos(dr)*l; y+=math.sin(dr)*l; pts.append((x,y))
        if any(OX+30<px<OX+66 and OY+20<py<OY+74 for px,py in pts): continue
        im=Image.new('L',(W,H)); dd=ImageDraw.Draw(im); dd.line(pts,fill=255,width=3); g=np.array(im)>0; im=Image.new('L',(W,H)); ImageDraw.Draw(im).line(pts,fill=255,width=1); k=np.array(im)>0
        img[g]=img[g]*.25+np.array(hx(col[0]))*.75; img[k]=hx(col[1])
def cell(g,fm,d='down',an='idle0',f=0,N=8,bg=None,au=True):
    n,hk,pk,ey,lk,ac,ry=fm; I=(np.array(bg,float) if bg is not None else np.zeros((H,W,3))+np.array((30,34,52.))).copy()
    if ac and au: A=aura(ac,f,N,1.06 if hk=='ss3' else 1,n); a=A[...,3:]; I=I*(1-a)+A[...,:3]*a
    s,al=sprite(g,fm,d,an,f); 
    if not(ac and au): 
        m=((XX-48-OX)/17)**2+((YY-90-OY)/4)**2<=1; I[m]*=.6
    I[al]=s[al]
    if ry and au: rayos(I,ry,f,seed=n+g+d)
    return I.clip(0,255).astype(np.uint8)
