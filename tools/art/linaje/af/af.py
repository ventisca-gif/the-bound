import sys; sys.argv=[sys.argv[0],'.']   # carpeta donde cuerpos.py dejó los cuerpos
import fases as Q
from fases import *
def P(*c): return [hx(x) for x in c]
PAL.update(plata5=P('#3c4256','#727a94','#a6aec4','#d2d8e6','#ffffff'),blanco=P('#565a78','#9ca2c0','#d4d8ea','#f6f8ff','#ffffff'),azul7=P('#080c2a','#121a4c','#20307c','#3c52ac','#7088d8'),cola8=P('#7a5a08','#b88c14','#e8c030','#fbe06a','#fff6b8'),colag=P('#3a4258','#5a6684','#8e9ab6','#b8c2d8','#e4eaf6'),colan=P('#08080e','#14141c','#24242e','#3c3c4c','#60607a'))
ORO='oro'
MANE=[((40,40),(4,80),22,-9),((56,40),(92,80),22,9),((38,46),(14,97),20,-6),((58,46),(82,97),20,6),((48,46),(31,103),18,-2),((48,46),(65,103),18,2),((38,34),(-3,60),18,-9),((58,34),(99,60),18,9)]
F['ss5']=dict(a=MANE,b=[((61,43),(85,54),11,4),((36,43),(11,54),11,-4),((61,36),(92,36),14,6),((36,36),(4,36),14,-6),((59,31),(86,12),15,5),((38,31),(11,12),15,-5),((55,28),(71,-6),15,3),((42,28),(27,-6),15,-3),((49,28),(51,-14),17,1)],
  f=[((37,27),(30,54),8,3),((60,27),(66,52),7,-3),((44,24),(35,37),7,3),((52,23),(62,60),8,-7)],ant=[((55,20),(98,22),3.4,-13)])
F['ss6']=dict(a=MANE,b=F['ss5']['b'][:-1]+[((48,28),(44,-10),17,-2)],f=[((36,28),(29,70),11,3),((60,28),(67,70),11,-3),((43,25),(35,37),7,3),((54,25),(62,37),7,-3)],coletas=1)
F['ss7']=dict(a=MANE+[((40,30),(4,30),18,-7),((56,30),(92,30),18,7)],b=[((61,38),(92,42),13,5),((36,38),(4,42),13,-5),((60,31),(90,18),14,6),((37,31),(6,18),14,-6),((57,27),(78,1),14,4),((40,27),(18,1),14,-4),((49,26),(61,-11),14,3),((48,26),(36,-11),14,-3)],f=[((35,30),(33,44),5,1),((61,30),(64,44),5,-1),((44,22),(47,34),8,1),((52,22),(50,34),7,-1),((40,24),(36,37),6,1),((56,24),(61,37),6,-1),((49,21),(38,43),5,8)],frente=1)
F['ss8']=dict(a=MANE,b=[((61,43),(85,56),12,4),((36,43),(11,56),12,-4),((61,37),(94,40),15,6),((36,37),(2,40),15,-6),((60,33),(90,20),14,5),((37,33),(6,20),14,-5),((57,29),(76,0),15,4,ORO),((40,29),(20,0),15,-4,ORO),((53,28),(62,-13),15,2,ORO),((44,28),(35,-13),15,-2,ORO),((48,28),(49,-19),15,0,ORO)],
  f=[((36,29),(31,54),7,2),((60,29),(65,54),7,-2),((43,24),(35,38),8,3,ORO),((54,24),(62,38),8,-3,ORO)],ant=[((53,18),(97,20),3.4,-14,ORO)])
sm=lambda L:[((q[0][0],q[0][1]),(q[1][0],q[1][1]),*q[2:]) for q in L]
SM=SD['ss3']['b'][:4]
SD['ss5']=dict(b=SM+[((54,30),(88,12),16,6),((49,28),(72,-8),16,5),((43,28),(48,-14),15,2)],f=SD['ss3']['f']+[((42,25),(33,56),7,4)],ant=[((44,20),(6,14),3.2,8)])
SD['ss6']=dict(b=SM+[((54,30),(88,12),16,6),((49,28),(70,-6),16,5),((42,29),(44,-10),14,1)],f=[((50,31),(45,72),11,3)]+SD['ss3']['f'][1:],coletas=1)
SD['ss7']=dict(b=SM+[((55,33),(95,32),17,7),((54,28),(90,10),16,7),((48,26),(76,-6),14,6),((43,26),(58,-8),12,4)],f=[((52,32),(50,46),7,1),((40,24),(29,40),5,8)],frente=1)
SD['ss8']=dict(b=SM+[((55,31),(92,16),16,6),((51,29),(78,-3),15,5,ORO),((46,28),(60,-16),15,3,ORO),((41,28),(43,-17),14,1,ORO)],f=[SD['ss3']['f'][0]]+[q+(ORO,) for q in SD['ss3']['f'][1:]],ant=[((42,20),(4,12),3.2,8,ORO)])
AF=[('SSJ 5','ss5','plata5','rojo','s5',['#5a6ca8','#aebede','#ffffff'],4,'colag'),('SSJ 6','ss6','blanco','oro','s6',['#a01c2c','#ffb0a0','#fffaf0'],3,'colan'),('SSJ 7','ss7','azul7','neg7','s7',['#3040b8','#6a84ff','#ff9ab0'],6,None),('SSJ 8','ss8','plata5','rojo','s8',['#c88a10','#ffd84a','#fffbe0'],5,'cola8'),('GEAR 4','g4','negro',None,None,None,0,None)]
EY=dict(rojo=('#6a0c18','#3a0610','#e02030','#ff8a80'),oro=('#8a5a08','#4a2c04','#e8b020','#ffe88a'),neg7=('#120c14','#0a060c','#ffd820','#1a121c'))
SK5=[hx(c) for c in ('#8a5a48','#c88c68','#dea684','#f2c4a2','#ffe2c8')]
VI=P('#2c1a48','#4e3478','#7a58a8'); BLA=(238,236,246)
def rectp(B,x0,y0,x1,y1,fn,solo=True):
    for y in range(y0,y1):
        for x in range(x0,x1):
            if 0<=x<96 and 0<=y<96 and (not solo or B[y,x,3]):
                c=fn(x,y)
                if c is not None: B[y,x,:3]=c; B[y,x,3]=255
def overlay(B,g,d,k,by):
    """detalles a 2x sobre el cuerpo: faldón, cinturón, muñequeras, brazalete, botas"""
    T=(38,58) if g=='m' else (40,58); T=(40,56) if d=='left' else T; L=[(42,50)] if d=='left' else [(38,46),(52,60)] if g=='m' else [(38,46),(50,58)]
    arms=[(44,48)] if d=='left' else ([(34,38),(58,62)] if g=='m' else [(36,40),(58,62)]); y=by
    g_=PALV; ver,nar,cu=g_['ver'],P('#8a4a08','#d07c14','#f2a838'),P('#3a1c0c','#6a3818','#94582c')
    sh=lambda p,x,a,b:p[3] if x<a+2 else p[1] if x>=b-4 else p[2]
    if k in('s5','s8'):
        a,b=T; cen=(a+b)//2 if d!='left' else a+3
        rectp(B,a,66+y,b,69+y,lambda x,yy:(P('#5a0a12','#a01824','#d83440') if k=='s8' else cu)[2 if yy==66+y else 1 if yy==67+y else 0])
        if d!='up':
            for yy in range(65+y,70+y):
                for x in range(cen-3,cen+3):
                    e=((x+.5-cen)/3)**2+((yy+.5-67.5-y)/2.6)**2
                    if e<=1: B[yy,x]=(*((BLA if (x+yy)%3 else VI[1]) if e>.25 else VI[0]),255)
        for r,yy in enumerate(range(69+y,78+y)):     # faldón
            f=min(2,r//3); x0,x1=a-f,b+f
            for x in range(x0,x1):
                c=sh(ver,x,x0,x1)
                if (x-x0)%6==5 and r>1: c=ver[1]
                if r>=7: c=nar[1 if r==8 else 2] if (x+r)%3 else nar[0]
                B[yy,x]=(*c,255)
            for x in (x0-1,x0-2,x1,x1+1):
                if not B[yy,x,3] or f: B[yy,x]=(*OUT,255)
        if d=='down' and k=='s5':
            for (x,yy) in [(51,71),(52,71),(53,71),(50,72),(51,72),(52,72),(53,72),(54,72),(55,72),(51,73),(52,73),(53,73),(51,74),(53,74),(54,74),(54,70),(50,70)]: B[yy+y,x,:3]=(36,84,156)
            for (x,yy) in [(40,71),(41,72),(42,73),(43,74),(42,71),(43,72),(41,74),(44,70)]: B[yy+y,x,:3]=(200,40,34)
        for i,(a0,b0) in enumerate(L):
            rectp(B,a0,79,b0,81,lambda x,yy:nar[2 if yy==79 else 1] if (x+yy)%3 else nar[0])
            m=a0+3; rectp(B,m,81,m+2,88,lambda x,yy:((30,78,150) if (i==0 or k=='s8') else (196,40,34)) if x==m else ((20,54,110) if (i==0 or k=='s8') else (140,20,22)))
        for i,(a0,b0) in enumerate(arms):
            rectp(B,a0,64+y,b0,68+y,lambda x,yy:(BLA if (yy-y)%2 else VI[1]) if k=='s5' else ((20,20,28) if (yy-y)%2 else (92,96,116)))
            if i==0 and d!='up' or d=='up' and i==1: rectp(B,a0,59+y,b0,63+y,lambda x,yy:nar[2] if yy in(59+y,62+y) and x%2 else ver[3] if x<a0+1 else ver[2])
    if k=='s6':
        ro=g_['ro']
        for a0,b0 in arms: rectp(B,a0,63+y,b0,68+y,lambda x,yy:ro[1] if yy in(63+y,67+y) else ro[3] if x==a0 else ro[2])
        if d!='up': 
            for r in range(9): 
                x=(T[0]+3 if d!='left' else T[0]+4)+(r//4); B[70+y+r,x:x+3,:3]=ro[2]; B[70+y+r,x+2,:3]=ro[1]; B[70+y+r,x:x+3,3]=255
        for a0,b0 in L: rectp(B,a0,80,b0,82,lambda x,yy:ro[3] if yy==80 else ro[1]); rectp(B,a0+4,82,a0+5,88,lambda x,yy:ro[0])
    if k=='s7':
        ca,bo=g_['ca'],P('#5a3c10','#c09038','#f0d080')
        for a0,b0 in arms:
            rectp(B,a0,58+y,b0,63+y,lambda x,yy:(20,22,32) if yy<61+y or (x+yy)%2==0 and yy<62+y else None); rectp(B,a0,64+y,b0,68+y,lambda x,yy:g_['in'][1] if yy in(64+y,67+y) else g_['in'][3] if x==a0 else g_['in'][2])
        for i,(a0,b0) in enumerate(L):   # roto por la rodilla
            rectp(B,a0+1,75,b0-1,78,lambda x,yy:SK5[2] if (yy==76 or (x+i)%3==0) and not (yy==77 and x%2) else ca[1]); rectp(B,a0,78,b0,81,lambda x,yy:ca[3] if (x%3==0 and yy<81) else ca[2] if yy<80 else None)
            rectp(B,a0+3,81,a0+5,88,lambda x,yy:(190,28,34) if x==a0+3 else (120,12,20)); rectp(B,a0,83,b0,85,lambda x,yy:bo[2] if (x+yy)%2 else bo[1]); rectp(B,a0-2,87,b0,88,lambda x,yy:(176,24,30))
        if d=='down': 
            for x,yy in [(41,66),(44,65),(54,64),(52,66),(56,62)]: B[yy+y,x,:3]=ca[0]
PALV=dict(ver=P('#1e4a10','#2f7418','#4aa524','#6cc838','#a2ea6c'),ro=P('#4a0610','#8a0e1a','#c41c24','#e83c38','#ff8070'),ca=P('#3a0616','#6c0a2a','#a01430','#d4242c','#ff5a44'))
PALV['in']=P('#14123c','#221e60','#342e88','#4c46b0','#7c78dc')
def spr(g,fm,d='down',f=0):
    n,hk,pk,ey,lk,_,_,tl=fm; pal=PAL[pk]; B=body(g,lk,d,'idle0'); by=0; img=np.zeros((H,W,3),np.uint8); al=np.zeros((H,W),bool); hs={'down':F,'left':SD}.get(d,{}).get(hk)
    if d=='up':
        b=[((96-q[0][0],q[0][1]),(96-q[1][0],q[1][1]),q[2],-q[3],*q[4:]) for q in F[hk]['a']+F[hk]['b']]+[((48,44),(48,106),20,0),((41,42),(36,92),13,-2),((55,42),(60,92),13,2)]
        if hk=='ss8': b+=[((41,24),(37,46),11,-2,ORO),((55,24),(59,46),11,2,ORO),((48,22),(48,52),12,0,ORO)]
        hs=dict(b=b,f=[])
    def dr(L,I,A,amp=1.):
        for i,q in enumerate(L):
            b,t,w,c=q[:4]; p_=PAL[q[4]] if len(q)>4 else pal; jy=1.6*math.sin(f*math.pi/4+i*1.3)*amp; spike(I,A,b,(t[0]+jy*.5,t[1]+jy),w,p_,c)
    def edge(I,A): o=dil(A,2)&~A; I[o]=OUT; A|=o
    if d=='down': dr(hs['a'],img,al); edge(img,al)
    if tl: 
        old=PAL['piel']; PAL['piel']=PAL[tl]; ti=np.zeros_like(img); ta=np.zeros_like(al); tail(ti,ta,d if d!='up' else 'up',f); edge(ti,ta); PAL['piel']=old
        if d!='up': img[ta]=ti[ta]; al|=ta
    for s,t in zip(SRC,EY[ey]): B[(B[...,:3]==s).all(-1)&(B[...,3]>0),:3]=hx(t)
    overlay(B,g,d,lk,by)
    if hk=='ss7' and d!='up':   # ojos negros con el iris amarillo, dientes apretados y pinturas de batalla
        W_=(B[...,:3]==(255,255,255)).all(-1); B[W_,:3]=(24,14,22)
        if d=='down': B[47:52,43:53,:3]=(92,28,34); B[48:51,44:52,:3]=(238,238,244); B[49,44:52,:3]=(150,150,166); B[47:52,[43,52],:3]=(150,84,70)
        if d=='down':
            for q in range(6): B[37+q//2,39+q,:3]=(18,20,44); B[37+q//2,58-q,:3]=(18,20,44)
        for x in ([(40,44),(54,58)] if d=='down' else [(36,40)]): B[38:40,x[0]:x[1],:3]=(168,108,86)
    m=B[...,3]>0; sub=img[OY:OY+96,OX:OX+96]; sub[m]=B[m][:,:3]; al[OY:OY+96,OX:OX+96]|=m
    hi=np.zeros_like(img); ha=np.zeros_like(al); yy=YY-OY; xx=XX-OX
    up_=PAL[ORO] if hk=='ss8' else pal; alto=1 if hs.get('frente') else 0
    if d=='down': cap(hi,ha,48,37,16.2,16.5,up_,(yy<(28 if alto else 31)+((xx-48)/16)**2*(6 if alto else 4)))
    elif d=='left': cap(hi,ha,47,37,16,16.5,up_,(yy<(27 if alto else 31))&(xx>(36 if alto else 0))|(xx>(48 if alto else 47)+(yy-31)*.18)&(yy<50))
    else: cap(hi,ha,48,38,16.5,17,up_)
    dr(hs['b'],hi,ha)
    if d=='down': ha&=~((np.abs(xx-48)<14.2)&(yy>(33 if alto else 36.5)+np.abs(xx-48)*.12)&(yy<60))
    dr(hs['f'],hi,ha,.5)
    if hs.get('ant'): dr(hs['ant'],hi,ha,1.4)
    if hs.get('coletas'):   # puntas atadas con cinta roja
        ro=PALV['ro']
        for (x,y,r) in ([(30,64,4),(66,64,4)] if d=='down' else [(46.5,65,4)]):
            q=(np.abs(yy-y)<2)&(np.abs(xx-x)<r)&ha; hi[q]=ro[2]; hi[q&(yy>y)]=ro[1]; hi[q&(xx<x-1)]=ro[3]
    if hk=='ss6' and d!='up':   # medallón dorado en la frente
        c0=(48,35.5) if d=='down' else (34.5,35.5); e=((xx-c0[0])/(4 if d=='down' else 2.4))**2+((yy-c0[1])/4)**2; q=e<=1; hi[q]=hx('#7a4a08'); q2=e<=.62; hi[q2]=hx('#f2b828'); hi[(e<=.3)&(xx<c0[0])]=hx('#ffeb96'); hi[(np.abs(xx-c0[0]-.2)<.8)&(np.abs(yy-c0[1]-.4)<.8)]=hx('#c8281c'); ha|=q
        if d=='down':
            for x in (40,55): q=(np.abs(xx-x-.5)<1)&(np.abs(yy-36)<2.4); hi[q]=hx('#c8281c'); ha|=q
    o1=dil(ha)&~ha; o2=dil(ha,2)&~ha; face=np.zeros_like(al); face[OY+22:OY+54,OX+34:OX+62]=True; b_=al&face
    img[o1&b_]=pal[0]; q=o2&~b_; img[q]=OUT; al|=q; img[ha]=hi[ha]; al|=ha
    if tl and d=='up': img[ta]=ti[ta]; al|=ta
    return img,al
# ------------------------------------------------------------------ 4.ª MARCHA: cuerpo gigante propio
HAK=P('#0a0408','#1c0a12','#38101f','#7a1a34','#e0587c'); HAF=P('#0a0408','#160810','#2a0c18','#541226','#b03a58')
def vol(I,A,cx,cy,rx,ry,pal,rot=0,cut=None,borde=True,brillo=True):
    X=XX-OX-cx; Y=YY-OY-cy; c,s=math.cos(rot),math.sin(rot); u=(X*c+Y*s)/rx; v=(-X*s+Y*c)/ry; r=u*u+v*v; M=r<=1
    if cut is not None: M&=cut
    z=np.sqrt(np.clip(1-r,0,1)); nx=(u*c-v*s); ny=(u*s+v*c); l=-nx*.5-ny*.62+z*.6
    if borde: b=dil(M)&~M&A; I[b]=pal[0]
    k=np.full((H,W),2); k[l>.62]=3; k[l<.18]=1; k[l<-.22]=0
    if brillo: k[l>.93]=4
    for q in range(5): I[M&(k==q)]=pal[q]
    A|=M; return M
def linea(I,pts,col,w=1.2,M=None):
    im=Image.new('L',(W,H)); ImageDraw.Draw(im).line([(x+OX,y+OY) for x,y in pts],fill=255,width=int(round(w))); q=np.array(im)>0
    if M is not None: q&=M
    I[q]=col
def curva(p0,p1,p2,n=14): return [((1-t)**2*p0[0]+2*t*(1-t)*p1[0]+t*t*p2[0],(1-t)**2*p0[1]+2*t*(1-t)*p1[1]+t*t*p2[1]) for t in [i/n for i in range(n+1)]]
def puno(I,A,cx,cy,s,d=1):
    """puño endurecido: palma y cuatro dedos con brillo"""
    M=vol(I,A,cx,cy,17*s,16*s,HAK)
    for i in range(4): vol(I,A,cx+(-10.5+i*7)*s,cy+7*s,4.3*s,7*s,HAK)
    vol(I,A,cx+d*9*s,cy-1*s,8*s,4.6*s,HAK,d*.35)
    linea(I,curva((cx-11*s,cy-9*s),(cx-4*s,cy-13*s),(cx+4*s,cy-12*s)),(255,196,212),2); linea(I,curva((cx-13*s,cy-4*s),(cx-12*s,cy-7*s),(cx-10*s,cy-8*s)),(255,150,180),1)
def paso(f):
    """caminata a botes de la 4.a marcha (8 cuadros, 2 botes): salto, caída (0-1) y qué pierna va delante"""
    p=2*math.pi*f/8; h=abs(math.sin(p)); return round(13*h),max(0,1-1.6*h),h,math.cos(p)
def g4(g,d='down',f=0,anda=False):
    I=np.zeros((H,W,3),np.uint8); A=np.zeros((H,W),bool); b=math.sin(f*math.pi/4); dy=round(b*1.6); sq=1+b*.02; salto,cae,h,co=paso(f) if anda else (0,0,0,0);
    if anda: dy=round(6*cae-1.5*h); sq=1-.09*cae+.05*h
    fem=g=='f'; x=XX-OX; y=YY-OY
    def edge(n=2): 
        o=dil(A,n)&~A; I[o]=OUT; A[:]=A|o
    PV=PAL['negro']; VEST=PALV['ro']; AZ_=P('#16285c','#24428c','#3a64bc','#5c8ce0','#9cc0f8'); FL=P('#8c8ca4','#b8b8cc','#e0e0ee','#f6f6ff','#ffffff'); AM=P('#8a5a08','#c88c14','#f0bc30','#ffdc62','#fff4b0')
    lado=d=='left'; esp=d=='up'; cy=50+dy; rx=(25 if fem else 28)-(4 if lado else 0)+2.5*cae-1.2*h; ry=24*sq
    # cinta del fajín al viento
    if not lado: spike(I,A,(66,72+dy),(96,64+dy+b*3),7,AM,5); spike(I,A,(66,73+dy),(92,78+dy-b*3),6,AM,-4)
    else: spike(I,A,(60,72+dy),(90,66+dy+b*3),7,AM,5)
    edge()
    # brazos de atrás y piernas
    pier=[(36,-1),(60,1)] if not lado else [(48,-1),(50,1)] if anda else [(44,-1),(54,1)]
    if lado and anda:   # brazo del otro lado, detrás del cuerpo
        vol(I,A,42,44+dy,11,11,HAF); vol(I,A,39+8*co,53+dy,10,10,HAF); puno(I,A,34+17*co,62+dy-3*abs(co),.9,1); edge()
    for px,s in (pier if co>=0 or not lado else pier[::-1]):
        lx,ly=((-s*13*co if lado else 0),(-5*h if lado else -4*h-s*3.5*co)) if anda else (0,0); px+=lx; dyp,dy=dy,dy+ly
        vol(I,A,px+s*2,96+dyp*.4+ly,6.5,9.5,HAF); vol(I,A,px+s*2+(-3 if lado else s*2.5),105+(dyp*.3 if not anda else 0)+ly,8.5 if not lado else 9,4.6,HAK)
        linea(I,curva((px+s*2-3,90+ly),(px+s*2-4,95+ly),(px+s*2-3,100+ly)),(240,120,150),1)
        vol(I,A,px*.7+(px-lx)*.3+s,81+dyp*.6+ly*.5,12.5 if not lado else 11,11,AZ_)
        for q in range(5): vol(I,A,px+s-9+q*4.6,90.5+dyp*.6+ly*.8+(q%2),3.4,3,FL,borde=False)
        dy=dyp
    # hombros y brazos: piel que se vuelve negra
    def brazo(s,cxh,fx,fy,esc):
        if s<0 or not lado:
            vol(I,A,cxh,36+dy,12,12,SK5); vol(I,A,cxh+s*8,43+dy,11.5,11,HAK)
            for q in range(3): spike(I,A,(cxh+s*(2+q*3),44+dy-q*4),(cxh-s*(7-q*2),40+dy-q*6),6,HAK,s*2,hl=False)
            vol(I,A,(cxh+s*8+fx)/2,(43+fy)/2+dy,11.5*esc,11*esc,HAK); puno(I,A,fx,fy+dy,esc,-s)
    if not lado: 
        T=None
    # torso redondo
    if lado: brazo(1,0,0,0,0)
    M=vol(I,A,48,cy,rx,ry,SK5); cu=vol(I,A,48,31+dy,rx*.86,13,SK5,borde=False) ; M|=cu
    linea(I,[(20,20)]*2,(0,0,0),1)
    # unir cuello
    MS=M.copy()
    if not esp:
        ox=-7 if lado else 0
        for s in (-1,1):
            if lado and s>0: continue
            linea(I,curva((48+ox,43+dy),(48+ox+s*10,48+dy),(48+ox+s*19,40+dy)),SK5[0],1,M); linea(I,curva((48+ox+s,44+dy),(48+ox+s*10,49+dy),(48+ox+s*18,42+dy)),SK5[1],1,M)
        linea(I,[(48+ox,32+dy),(48+ox,67+dy)],SK5[1],1,M)
        for r in (52,58,64): linea(I,curva((48+ox-10,r+dy),(48+ox,r+2+dy),(48+ox+10,r+dy)),SK5[1],1,M)
        # marcas de fuego
        TA=P('#4a0c14','#7a1a20'); 
        for s in (-1,1):
            if lado and s>0: continue
            for p in ([(26,34),(38,30),(33,24)],[(25,40),(36,44),(40,34)],[(24,50),(34,50),(33,58)],[(26,60),(36,60),(34,68)],[(10,29),(14,38),(6,40)]):
                pts=curva(*[(48+ox+s*q[0]*(rx/28),q[1]+dy) for q in p]); linea(I,pts,TA[1],2,M); linea(I,pts,TA[0],1,M)
        FU=P('#4a0c14','#6a141c','#8a1e28','#a83038','#c04c50'); t_=np.zeros_like(I); a_=np.zeros_like(A)
        for s in ((-1,1) if not lado else (-1,)):
            for (y0,l,hh) in ((54,15,-7),(61,13,-5),(48,10,-8)): spike(t_,a_,(48+ox+s*(rx-2),y0+dy),(48+ox+s*(rx-2-l),y0+hh+dy),5.5,FU,s*3,hl=False)
        a_&=M; I[a_]=t_[a_]
        # cicatriz en X
        if not fem: 
            for s in (-1,1): linea(I,[(48+ox-4*s,34+dy),(48+ox+4*s,42+dy)],(150,78,62),1,M)
    else:
        linea(I,[(48,30+dy),(48,68+dy)],SK5[1],2,M)
        for s in (-1,1): linea(I,curva((48+s*6,34+dy),(48+s*20,42+dy),(48+s*8,54+dy)),SK5[1],1,M)
    # chaleco rojo abierto (de espaldas, entero) y top de mujer
    if esp: V=M&(y<64+dy)
    elif lado: V=M&(x>50+np.abs(y-46-dy)*.12)&(y<68+dy)
    else: V=M&(np.abs(x-48)>rx-6.5-np.clip((40+dy-y)*.35,0,6))&(y<68+dy)
    cc=np.full((H,W),2); cc[x<48-rx*.55]=3; cc[x>48+rx*.6]=1; 
    if esp: cc[(np.abs(x-48)<1)]=1
    for q in (1,2,3): I[V&(cc==q)]=VEST[q]
    e=V&~np.roll(V,1 if True else 0,1)|V&~np.roll(V,-1,1); 
    if not esp: I[(e&(dil(M&~V)))&V]=AM[2]
    if fem and not esp:   # top amarillo y rojo, solo en el pecho
        ox=-7 if lado else 0; TP=(M&~V if not lado else M)&(y>33+dy+np.abs(x-48-ox)*.05)&(y<48.5+dy-np.abs(x-48-ox)*.10)&((x<52) if lado else True)
        I[TP]=VEST[2]
        for s in ((-1,1) if not lado else (-1,)):
            e_=((x-(48+ox+s*8.5))/9)**2+((y-41-dy)/7.5)**2; I[TP&(e_<.75)]=VEST[3]; I[TP&(((x-(48+ox+s*8.5)+2.5)/4)**2+((y-38.5-dy)/2.4)**2<1)]=VEST[4]
        I[TP&(np.abs(x-48-ox)<1)]=VEST[1]; I[TP&(y>46.5+dy-np.abs(x-48-ox)*.10)]=AM[2]; I[TP&(y<34.6+dy+np.abs(x-48-ox)*.05)]=AM[3]
        for s in ((-1,1) if not lado else (-1,)): linea(I,[(48+ox+s*13,34+dy),(48+ox+s*15,24+dy)],VEST[2],2,M)
    # fajín
    Z=M&(y>65.5+dy); 
    zc=np.full((H,W),2); zc[y<68+dy]=3; zc[y>71+dy]=1; zc[(np.floor(x)%7==0)]=1
    for q in (1,2,3): I[Z&(zc==q)]=AM[q]
    if not lado:
        for s in (-1,1): brazo(s,48+s*(rx-3),48+s*(rx+20+(4*h if anda else 0)),62+(s*9*co-5*h if anda else (b*2)*s),1.0)
    else: brazo(-1,50,(34-17*co) if anda else 26,63+(-3*abs(co)-3*h if anda else b*2),1.0)
    edge()
    # cabeza (la del cuerpo del juego) y pelo
    B=body(g,'s7',d,'idle0'); HD=np.zeros((96,96),bool); HD[:54]=B[:54,:,3]>0; E=EYE['neg']
    for s,t in zip(SRC,E): B[(B[...,:3]==s).all(-1)&(B[...,3]>0),:3]=hx(t)
    up=-33+dy+(0); 
    if d!='up':   # marcas rojas en los ojos y ceño
        for (x0,x1,o) in ([(40,43,-1),(54,57,1)] if d=='down' else [(36,39,1)]):
            for yy in range(37,49):
                for xx in range(x0-3,x1+4):
                    if B[yy,xx,3] and abs(B[yy,xx,:3].astype(int)-(222,166,132)).sum()<70 and ((xx<x0 and o<0 and x0-xx<=2) or (xx>x1 and o>0 and xx-x1<=2) or (x0<=xx<=x1 and yy in(48,39))): B[yy,xx,:3]=(150,24,36)
        if d=='down': 
            for k in range(6): B[37+k//2+0,39+k,:3]=(20,12,18); B[37+k//2,58-k,:3]=(20,12,18)
            B[49:52,44:52,:3]=(236,236,242); B[49:52,[44,51],:3]=(90,30,34); B[50,45:51,:3]=(160,160,176)
    ys,xs=np.where(HD); I[ys+OY+up,xs+OX]=B[ys,xs,:3]; A[ys+OY+up,xs+OX]=True
    hk={'down':F['base'],'left':SD['base']}.get(d) or back('base'); hi=np.zeros_like(I); ha=np.zeros_like(A); sh=lambda q,k=.8:((q[0][0],q[0][1]+up),(48+(q[1][0]-48)*k,38+(q[1][1]-38)*k+up),q[2],q[3])
    def dr(L,k,amp=1.):
        for i,q in enumerate(L): bb,t,w,c=sh(q,k); j=math.sin(f*math.pi/4+i*1.3)*amp; spike(hi,ha,bb,(t[0]+j*.5,t[1]+j),w,PV,c)
    if fem: dr({'down':[((37,42),(20,74),12,-4),((59,42),(76,74),12,4)]}.get(d,FEM[d]),1)
    yy=y-up
    if d=='down': cap(hi,ha,48,37+up,16.2,18,PV,(yy<31+((x-48)/16)**2*4))
    elif d=='left': cap(hi,ha,47,37+up,16,17.5,PV,(yy<31)|(x>47+(yy-31)*.18)&(yy<50))
    else: cap(hi,ha,48,38+up,16.5,18,PV)
    dr(hk['b'],.86)
    if d=='down': ha&=~((np.abs(x-48)<14.2)&(yy>36.5+np.abs(x-48)*.12)&(yy<60))
    if d=='up': dr([((40,30),(37,48),9,-1),((56,30),(59,48),9,1),((48,27),(48,50),10,0)],1)
    else: dr(hk['f'],1,.5)
    o1=dil(ha)&~ha; o2=dil(ha,2)&~ha; face=(np.abs(x-48)<14)&(yy>22)&(yy<54); b_=A&face; I[o1&b_]=PV[0]; q=o2&~b_; I[q]=OUT; A|=q; I[ha]=hi[ha]; A|=ha
    if salto: I=np.concatenate([I[salto:],np.zeros((salto,W,3),np.uint8)]); A=np.concatenate([A[salto:],np.zeros((salto,W),bool)])
    return I,A
def vapor(f,N,delante):
    """cintas de vapor blanco alrededor de los hombros"""
    out=np.zeros((H,W,4)); r=rng('vapor',delante)
    for k in range(16 if not delante else 3):
        a=r.random()*6.28; u=(f/N+r.random())%1; cx0=48+math.cos(a)*(40+r.random()*14); cy0=(42+math.sin(a)*(34+r.random()*14) if not delante else 92+r.random()*14)-u*16; R=8+8*math.sin(math.pi*u); al_=.92*min(1,1.6*math.sin(math.pi*u))
        for j in range(3):
            e=((XX-OX-cx0-(j-1)*R*.95)/(R*(1-.18*j)))**2+((YY-OY-cy0+(j-1)*2.5)/(R*.62*(1-.12*j)))**2; M=e<=1; gx=(YY-OY-cy0+(j-1)*2.5)>R*.18; col=np.where(gx[...,None],np.array((196,206,232.)),np.array((250,252,255.))); out[M,:3]=col[M]; out[M,3]=np.maximum(out[M,3],al_)
    for k in range(6 if not delante else 0):   # hilos curvos
        a=r.random()*6.28+f/N*6.28*(1 if k%2 else -1)*.25; pts=[(48+math.cos(a+t*.22)*(46+t*1.2),44+math.sin(a+t*.22)*(34+t)) for t in range(9)]; im=Image.new('L',(W,H)); ImageDraw.Draw(im).line([(px+OX,py+OY) for px,py in pts],fill=255,width=3); q=np.array(im)>0; out[q]=(250,252,255,.8)
    return out
def celda(g,fm,d='down',f=0,N=8,bg=None,au=True):
    I=np.array(bg,float).copy(); gg=fm[1]=='g4'
    def mez(L): a=L[...,3:]; I[:]=I*(1-a)+L[...,:3]*a
    if gg and au: mez(vapor(f,N,False)*np.array([1,1,1,.8]))
    if fm[5] and au: mez(aura(fm[5],f,N,1.08,fm[0]))
    s,al=g4(g,d,f) if gg else spr(g,fm,d,f)
    if not au and not gg: m=((XX-48-OX)/17)**2+((YY-90-OY)/4)**2<=1; I[m]*=.6
    if gg: m=((XX-48-OX)/26)**2+((YY-110-OY)/4)**2<=1; I[m]*=.6
    I[al]=s[al]
    if gg and au: mez(vapor(f,N,True)*np.array([1,1,1,.55]))
    if fm[6] and au: rayos(I,fm[6],f,('#d02848','#ffe4ea') if fm[0]=='SSJ 7' else ('#e0a010','#fffbe0') if fm[0]=='SSJ 8' else ('#2c8cff','#e4fbff'),fm[0]+g+d)
    return I.clip(0,255).astype(np.uint8)
