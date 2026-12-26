"""8.40 · efectos de los ataques del Infinito (pixel art 2x con contorno y luz por escalones). Devuelve hojas RGBA; las empaqueta datos_inf.py."""
import math,random; import numpy as np
from PIL import Image,ImageDraw
hx=lambda c:tuple(int(c[i:i+2],16) for i in (1,3,5))
AZ=[hx(c) for c in ('#0a2a78','#1c5cd8','#38a0ff','#84dcff','#d6f8ff','#ffffff')]; OR=[hx(c) for c in ('#7a3204','#d8780c','#ffb41e','#ffe05c','#fff6b8','#ffffff')]
def malla(w,h): y,x=np.mgrid[0:h,0:w]; return x-(w-1)/2,y-(h-1)/2
def pinta(M,v,cortes,pal,al=None):
    """v: valor; cortes: de fuera a dentro"""
    for i,c in enumerate(cortes): m=v>=c; M[m,:3]=pal[i]; M[m,3]=255 if al is None else al[i]
def ruido(sem,n,k=5):
    r=random.Random(sem); return [(r.randint(2,9),r.uniform(0,6.28),r.uniform(.4,1),r.choice((-1,1))) for _ in range(k)]
def orla(a,t,sem,N,amp):
    """borde que ondula y cierra el bucle en N cuadros"""
    return sum(np.sin(a*q+f+s*2*math.pi*t/N)*w for q,f,w,s in ruido(sem,0))*amp/3
def esfera(R,N=4):
    """Esfera de Todos: núcleo blanco, remolinos y arcos de energía"""
    S=2*R+18; O=[]
    for t in range(N):
        M=np.zeros((S,S,4),np.uint8); x,y=malla(S,S); a=np.arctan2(y,x); r=np.hypot(x,y); B=R+orla(a,t,'e%d'%R,N,2.2+R*.02)
        for k,al in ((7,60),(4,120)): m=r<=B+k-1; M[m]=(*AZ[1 if k==7 else 2],al)
        m=r<=B; u=np.clip(r/B,0,1); lz=u+.16*np.clip((x+y)/R,-1,1); c=np.digitize(lz,(.30,.52,.72,.88)); 
        for i,q in enumerate((5,4,3,2,1)): M[m&(c==i)]=(*AZ[q],255)
        # remolinos
        for k in range(3 if R<30 else 6):
            f=k*2*math.pi/(3 if R<30 else 6)+2*math.pi*t/N/(3 if R<30 else 6); w=np.abs((a-f-u*2.4+math.pi)%(2*math.pi)-math.pi)*r; m2=m&(w<1.0+R*.022*(1-u))&(u>.34)&(u<.94); M[m2]=(*(AZ[5] if k%2 else AZ[3]),255)
        m=(r<=B)&(r>B-1.4); M[m]=(*AZ[0],255); m=(((x+R*.34)/(R*.26))**2+((y+R*.40)/(R*.15))**2<=1); M[m]=(*AZ[5],255)
        O.append(M)
    return O
def onda(h,N=4,w=48):
    """tramo del cuerpo de la onda (se repite en horizontal)"""
    O=[]
    for t in range(N):
        H=h+12; M=np.zeros((H,w,4),np.uint8); x,y=np.mgrid[0:H,0:w][::-1]; y=y-(H-1)/2; f=2*math.pi*(x/w-t/N)
        b=h/2+np.sin(f*2+.6)*.9+np.sin(f*3)*.8*np.sign(y+.01); v=np.abs(y)
        for k,al in ((5,70),(2.5,130)): M[v<=b+k]=(*AZ[1 if k==5 else 2],al)
        for q,c in ((1,1.0),(2,.84),(3,.62),(4,.42),(5,.24)): M[v<=b*c+ (np.sin(f*2+q)*.9 if q>1 else 0)]=(*AZ[q],255)
        M[(v<=b)&(v>b-1.3)]=(*AZ[0],255)
        for k in range(3):     # hilos de luz que corren
            yy=math.sin(k*2.1)*h*.30; m=(np.abs(y-yy-np.sin(f+k)*h*.07)<.9)&(((x+k*17-t*w/N)%w)<w*.62); M[m]=(*AZ[5],255)
        O.append(M)
    return O
def punta(h,N=4):
    """frente de la onda: bola que revienta con púas de luz (mira a la derecha)"""
    W,H=int(h*1.7),int(h*1.9)+8; O=[]
    for t in range(N):
        M=np.zeros((H,W,4),np.uint8); x,y=malla(W,H); x=x+h*.12; a=np.arctan2(y,x); r=np.hypot(x,y); R=h*.60
        pu=np.abs(np.sin(a*4.5+t*math.pi/2))**3*h*.20+orla(a,t,'p%d'%h,N,2.4); B=R+pu*(np.cos(a)*.5+.6)
        for k,al in ((5,70),(2.5,130)): M[r<=B+k]=(*AZ[1 if k==5 else 2],al)
        for q,c in ((1,1.0),(2,.88),(3,.72),(4,.55),(5,.38)): M[r<=B*c]=(*AZ[q],255)
        M[(r<=B)&(r>B-1.4)]=(*AZ[0],255); O.append(M)
    return O
def boca(h,N=4):
    """salida de la onda en las manos: destello con aros"""
    S=int(h*1.7); O=[]
    for t in range(N):
        M=np.zeros((S,S,4),np.uint8); x,y=malla(S,S); a=np.arctan2(y,x); r=np.hypot(x,y); st=np.abs(np.cos(a*4+t*math.pi/N))**6*h*.26; B=h*.52+st
        for k,al in ((4,70),(2,130)): M[r<=B+k]=(*AZ[2],al)
        for q,c in ((2,1.0),(3,.84),(4,.66),(5,.48)): M[r<=B*c]=(*AZ[q],255)
        O.append(M)
    return O
def carga(N=4):
    O=[]
    for t in range(N):
        R=8+t*1.2; S=44; M=np.zeros((S,S,4),np.uint8); x,y=malla(S,S); a=np.arctan2(y,x); r=np.hypot(x,y); ra=(np.abs(np.sin(a*4+t*.8))**14)*(9-t*.5)
        for k,al in ((3,80),): M[r<=R+ra+k]=(*AZ[2],al)
        for q,c in ((1,1.0),(2,.86),(3,.7),(5,.48)): M[r<=(R+ra)*c]=(*AZ[q],255)
        O.append(M)
    return O
def estallido(N=8,K=1):
    """cúpula de luz que crece, se rompe y se deshace en nubes de energía; piedras que saltan"""
    W,H=int(264*K),int(232*K); O=[]; r_=random.Random('est'); bol=[(k*2*math.pi/34+r_.uniform(-.1,.1),r_.uniform(.70,1.04),r_.choice((9,13,17,21,26))*r_.uniform(.9,1.1),r_.uniform(.75,1.25)) for k in range(34)]+[(r_.uniform(0,6.28),r_.uniform(.15,.66),r_.uniform(10,20),r_.uniform(.6,.95)) for _ in range(16)]; pie=[(r_.uniform(-1,1),r_.uniform(.35,1.25),r_.randint(2,4),r_.uniform(.8,1.25)) for _ in range(18)]
    for t in range(N):
        M=np.zeros((H,W,4),np.uint8); x,y=malla(W,H); x=x/K; y=y/K-26; u=(t+1)/N; R=30+74*(1-(1-u)**2.2); a=np.arctan2(y*1.2,x); r=np.hypot(x,y*1.2); B=R+orla(a,t,'est',N,5)+np.abs(np.sin(a*9+t))*4*(1-u); hu=max(0,(t-2)/3)
        if t<5:
            den=r>=B*hu*.9
            for k,al in ((9,70),(4,130)): M[(r<=B+k)&den]=(*AZ[1 if k==9 else 2],al)
            for q,c in ((1,1.0),(2,.92),(3,.80),(4,.66),(5,.50)): M[(r<=B*c)&den]=(*AZ[q],255)
            M[(r<=B)&(r>B-1.8)]=(*AZ[0],255)
        if t>=2:        # nubes unidas: primero todos los contornos, luego los cuerpos y las luces
            L=[(math.cos(b)*R*d,math.sin(b)*R*d/1.2-(t-2)*4,(s*(1-min(1,(t-2)/(N-1.6)*v)**1.3) if d>=.7 or t>=3 else 0)) for b,d,s,v in bol]
            for dx,k,add,c in ((0,1,1.4,AZ[0]),(0,1,0,AZ[1]),(.16,.80,0,AZ[2]),(.30,.52,0,AZ[3]),(.40,.26,0,AZ[5])):
                if t>=6 and c==AZ[5]: continue
                m=np.zeros((H,W),bool)
                for X,Y,q in L:
                    if q>2: m|=np.hypot(x-X+q*dx,y-Y+q*dx*1.1)<=q*k+add
                M[m]=(*c,255)
        for (px,k,s,v) in pie:
            X=px*R*1.08; Y=24-math.sin(min(1,u*v)*math.pi)*78*k; m=(np.abs(x-X)<=s)&(np.abs(y-Y)<=s); M[m]=(74,60,52,255); m=(np.abs(x-X+1)<=s-2)&(np.abs(y-Y+1)<=s-2); M[m]=(150,126,104,255)
        if t<5: e=np.hypot(x,(y-24)*2.6); g=R*1.14+t*3; M[(np.abs(e-g)<3.4-t*.5)&(y>14)]=(*AZ[4],255)
        O.append(M)
    return O
def palma(N=4,K=1):
    """golpe de mano: estrella dorada con arco de velocidad"""
    O=[]
    for t in range(N):
        S=52*K; M=np.zeros((S,S,4),np.uint8); x,y=malla(S,S); x=x/K; y=y/K; a=np.arctan2(y,x); r=np.hypot(x,y); R=(9,16,19,21)[t]; pu=np.abs(np.cos(a*4+.4*t))**5; B=R*(.42+.8*pu); hu=(0,0,.45,.78)[t]
        for q,c in ((1,1.0),(2,.88),(3,.7),(5,.46)): M[(r<=B*c)&(r>=B*hu)]=(*OR[q],255)
        M[(r<=B)&(r>B-1.2)&(r>=B*hu)]=(*OR[0],255)
        if t: m=(np.abs(r-R*1.12)<1.1)&((a*3+t)%2.1<1.2); M[m]=(*OR[4],255)
        O.append(M)
    return O
def rugido(N=8):
    """Grito Primigenio: ondas rotas que se abren por el suelo y el aire"""
    W,H=384,272; O=[]
    for t in range(N):
        M=np.zeros((H,W,4),np.uint8); x,y=malla(W,H); a=np.arctan2(y*1.45,x); r=np.hypot(x,y*1.45)
        for k in range(3):
            u=((t/N)+k/3)%1; R=26+162*u; g=(9.5*(1-u)+1.4); z=np.sin(a*13+k*2+t*1.7)*5*u+orla(a,t,'g%d'%k,N,4); m=(np.abs(r-R-z)<g)&(np.sin(a*5+k*2.2+u*4)>-.93+u*.75)
            M[m]=(*OR[1],255); M[m&(np.abs(r-R-z)<g*.72)]=(*OR[3],255); M[m&(np.abs(r-R-z+g*.1)<g*.36)]=(*OR[5],255); o=m&(np.abs(r-R-z)>g-1.2); M[o]=(*OR[0],255)
        for k in range(18):       # agujas de sonido
            f=k*2*math.pi/18+(t%2)*.17; u=((t/N)*2+k*.37)%1; R0=60+110*u; w=np.abs((a-f+math.pi)%(2*math.pi)-math.pi)*r; m=(w<1.3)&(r>R0)&(r<R0+22*(1-u)+4); M[m]=(*OR[4],255)
        O.append(M)
    return O
def grietas():
    """suelo roto (3 pasos)"""
    O=[]; r=random.Random('gri'); L=[]
    for k in range(11):
        a=k*2*math.pi/11+r.uniform(-.2,.2); X,Y=0.,0.; P=[(X,Y)]; 
        for q in range(9): a+=r.uniform(-.5,.5); d=r.uniform(9,16); X+=math.cos(a)*d; Y+=math.sin(a)*d*.62; P.append((X,Y))
        L.append((P,[(r.randint(2,6),r.choice((-1,1))*r.uniform(.6,1.1)) for _ in range(2)]))
    for t in range(3):
        W,H=248,164; im=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(im); n=(4,7,10)[t]
        for col,w,dy in (((26,16,14,255),5,0),((255,196,70,255),2,0),((255,248,206,255),1,0)):
            for P,R in L:
                q=[(W/2+x,H/2+y+dy) for x,y in P[:n]]
                for i in range(len(q)-1): ww=max(1,round(w*(1-i/n)+.3)); 
                for i in range(len(q)-1):
                    if w<5 and i>n*.7: break
                    d.line([q[i],q[i+1]],fill=col,width=max(1,round(w*(1-i/n)+.4)))
                for (i,da) in R:
                    if i<n-1 and w!=1: a=math.atan2(P[i][1]-P[i-1][1],P[i][0]-P[i-1][0])+da; d.line([q[i],(q[i][0]+math.cos(a)*18,q[i][1]+math.sin(a)*12)],fill=col,width=max(1,w-2))
        O.append(np.array(im))
    return O
def salto(N=5):
    """Paso Instantáneo: el cuerpo se deshace en líneas verticales de luz"""
    O=[]; r=random.Random('salto'); L=[(r.uniform(-26,26),r.uniform(-46,46),r.uniform(14,40),r.choice((1,1,2,3))) for _ in range(30)]
    for t in range(N):
        W,H=76,140; M=np.zeros((H,W,4),np.uint8); x,y=malla(W,H); u=t/(N-1)
        for X,Y,l,w in L:
            l_=l*(1-u*.6); Y_=Y-u*30; X_=X*(1-u*.35); w_=w*(1-u*.5); m=(np.abs(x-X_)<=w_)&(np.abs(y-Y_)<=l_); M[m]=(*OR[2],255 if u<.7 else 170); M[(np.abs(x-X_)<=max(w_-1,.4))&(np.abs(y-Y_)<=l_*.8)]=(*OR[5],255 if u<.8 else 200)
        O.append(M)
    return O
def mota():
    O=[]
    for P in (AZ,OR):
        for R in (4,2.6): 
            M=np.zeros((13,13,4),np.uint8); x,y=malla(13,13); e=np.minimum(np.abs(x)*3+np.abs(y),np.abs(x)+np.abs(y)*3); r=np.hypot(x,y); M[(r<=R)|(e<=R*2)]=(*P[2],255); M[(r<=R*.7)|(e<=R*1.3)]=(*P[4],255); M[r<=R*.4]=(*P[5],255); O.append(M)
    return O
def todos(): return dict(e0=esfera(12),e1=esfera(26),e2=esfera(42),e3=esfera(60),e4=esfera(80),o0=onda(12),o1=onda(30),o2=onda(50),p0=punta(12),p1=punta(30),p2=punta(50),b1=boca(30),b2=boca(50),ca=carga(),ex=estallido(),eg=estallido(K=1.7),pa=palma(),pb=palma(K=2),ru=rugido(),gr=grietas(),sa=salto(),mo=mota())
if __name__=='__main__':
    T=todos(); y=0; o=Image.new('RGB',(1560,1500),(58,78,60)); x=0; al=0
    for k,F in T.items():
        for i in (range(len(F)) if len(F)<5 else range(0,len(F),2)):
            q=Image.fromarray(F[i]); 
            if x+q.width>1560: x=0; y+=al+4; al=0
            o.paste(q,(x,y),q); x+=q.width+4; al=max(al,q.height)
    o.crop((0,0,1560,min(1500,y+al))).save('fx.png'); print(y+al)
