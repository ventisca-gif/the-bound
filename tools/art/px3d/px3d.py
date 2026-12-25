import os
# Taller: formas extra, texturas por tipo de material, esqueleto por fotograma y horneado del atlas.
from motor import *
from PIL import Image
TAU=2*np.pi; I3=np.eye(3,dtype=F)
def look(d,up=(0,1,0)):   # base ortonormal con +y hacia d
    y=V(*d); y=y/ln(y); u=V(*up); x=np.cross(y,u)
    if ln(x)<1e-3: x=np.cross(y,V(0,0,1))
    x=x/ln(x); z=np.cross(x,y); return np.stack([x,y,z],1).astype(F)
class Rock:   # poliedro tallado
    def __init__(s,c,r,mat=None,seed=0,n=16,R=None,cut=.93):
        s.c=V(*c); s.r=V(*r); s.mat=mat; s.R=R; s.bc=s.c; s.br=max(r)*1.12; g=np.random.RandomState(seed); k=np.arange(n)+.5; ph=np.arccos(1-2*k/n)+g.uniform(-.18,.18,n); th=np.pi*(1+5**.5)*k+g.uniform(-.25,.25,n)
        s.n=np.stack([np.cos(th)*np.sin(ph),np.cos(ph),np.sin(th)*np.sin(ph)],1).astype(F); s.h=ln(s.n*s.r)*cut
    def d(s,p):
        q=p-s.c
        if s.R is not None: q=q@s.R
        return (q@s.n.T-s.h).max(-1)
class Cry:   # cristal: bipirámide hexagonal de a (base) a b (punta)
    def __init__(s,a,b,r,mat=None,m=.35,n=6,flat=1):
        s.a=V(*a); s.b=V(*b); s.L=float(ln(s.b-s.a)); s.R=look(s.b-s.a); s.r=r; s.mat=mat; s.m=m; s.bc=(s.a+s.b)/2; s.br=s.L/2+r; t=np.arange(n)*TAU/n+.26; s.dirs=np.stack([np.cos(t),np.sin(t)*flat],1).astype(F)
    def d(s,p):
        q=(p-s.a)@s.R; y=q[...,1]; rad=(q[...,[0,2]]@s.dirs.T).max(-1); m=s.m*s.L; up=(rad-s.r*(s.L-y)/(s.L-m)); lo=(rad-s.r*(.45+.55*y/m)); return np.maximum(np.maximum(up,lo)*.86,-y)
class Poly:   # silueta 2D (x,y) con grosor en z; bend curva hacia z con x², by con y²
    def __init__(s,pts,th=.02,c=(0,0,0),R=None,mat=None,bend=0,by=0,rnd=.005,bev=0):
        s.bev=bev
        s.p=np.array(pts,F); s.th=th; s.c=V(*c); s.R=R if R is not None else I3; s.mat=mat; s.bend=bend; s.by=by; s.rnd=rnd; m=(s.p.max(0)+s.p.min(0))/2; e=float(ln(s.p-m).max()); mz=max(abs(bend)*np.abs(s.p[:,0]).max()**2,abs(by)*np.abs(s.p[:,1]).max()**2); s.bc=s.c+s.R@V(m[0],m[1],0); s.br=e+th+rnd+float(mz)
    def d(s,p):
        q=(p-s.c)@s.R; x,y=q[...,0],q[...,1]; z=q[...,2]-s.bend*x*x-s.by*y*y; P=s.p; n=len(P); d=np.full(x.shape,9,F); sg=np.ones_like(x)
        for i in range(n):
            a=P[i]; b=P[i-1]; ex,ey=b-a; wx,wy=x-a[0],y-a[1]; h=np.clip((wx*ex+wy*ey)/(ex*ex+ey*ey+1e-9),0,1); d=np.minimum(d,(wx-ex*h)**2+(wy-ey*h)**2); c1=y>=a[1]; c2=y<b[1]; c3=ex*wy>ey*wx; sg=np.where((c1&c2&c3)|(~c1&~c2&~c3),-sg,sg)
        d=sg*np.sqrt(d); w=np.abs(z)-(s.th*np.clip(.12-d/s.bev,.12,1) if s.bev else s.th); return (np.minimum(np.maximum(d,w),0)+np.hypot(np.maximum(d,0),np.maximum(w,0))-s.rnd)*(.7 if s.bend or s.by or s.bev else 1)
class Cone:  # tronco abierto recto (faldas, conos) entre a y b
    def __init__(s,a,b,ra,rb,mat=None,wav=0,nw=7,ph=0): s.a=V(*a); s.b=V(*b); s.L=float(ln(s.b-s.a)); s.R=look(s.b-s.a); s.ra=ra; s.rb=rb; s.mat=mat; s.bc=(s.a+s.b)/2; s.br=float(np.hypot(s.L/2,max(ra,rb)))+wav; s.wav=wav; s.nw=nw; s.ph=ph
    def d(s,p):
        q=(p-s.a)@s.R; y=q[...,1]; t=np.clip(y/s.L,0,1); r=np.hypot(q[...,0],q[...,2]); rr=s.ra+(s.rb-s.ra)*t
        if s.wav: rr=rr+s.wav*(1-t)*np.sin(np.arctan2(q[...,2],q[...,0])*s.nw+s.ph)
        return np.maximum((r-rr)*.8,np.abs(y-s.L/2)-s.L/2)
def chain(f,n,r0,r1,mat=None,rf=None):  # tubo a lo largo de f(t)
    P=[f(k/n) for k in range(n+1)]; R=[(rf(k/n) if rf else r0+(r1-r0)*k/n) for k in range(n+1)]; return [Cap(P[k],P[k+1],R[k],R[k+1],mat) for k in range(n)]
# ------- texturas por tipo -------
def tex_kind(kd,p,n,sd):
    t=np.zeros(len(p),F)
    if kd=='bark': v=noise(p*V(17,3.2,17),1); w=noise(p*V(34,6,34),2); t=(v-.5)*.34+(w-.5)*.14-.3*(np.abs(v-.5)<.045)
    elif kd=='moss': d1,_,c=voro(p*15,9); t=(c-.5)*.24+(.42-d1)*.42
    elif kd=='cloud': d1,_,c=voro(p*7,9); t=(.45-d1)*.3+.06
    elif kd=='bone': v=noise(p*V(20,9,20),1); t=(v-.5)*.2-.04-.22*(np.abs(v-.47)<.02)
    elif kd=='stone': v=noise(p*9,1); w=noise(p*26,2); d1,d2,c=voro(p*4.5+noise(p*7,11)[:,None]*.5,5); t=(v-.5)*.2+(w-.5)*.16+(c-.5)*.12-.26*(d2-d1<.05)
    elif kd=='brick': 
        y=np.floor(p[:,1]*7); ang=np.arctan2(p[:,0],p[:,2])*3.2+(y%2)*.5; fy=p[:,1]*7-y; fx=ang-np.floor(ang); t=(h3(np.stack([y,np.floor(ang),y*0],-1),sd)-.5)*.2+(noise(p*20,2)-.5)*.12-.3*((fy<.1)|(fx<.09))
    elif kd=='fur': v=noise(p*V(26,7,26),1); w=noise(p*V(50,12,50),2); t=(v-.5)*.36+(w-.5)*.2
    elif kd=='scale': d1,d2,c=voro(p*V(13,13,13),9); t=(.38-d1)*.36+(c-.5)*.1-.12*(d2-d1<.06)
    elif kd=='feather': v=noise(p*V(30,8,30),1); d1,_,c=voro(p*V(11,7,11),3); t=(v-.5)*.2+(c-.5)*.2+(.4-d1)*.2
    elif kd=='cloth': v=noise(p*V(11,2.5,11),1); t=(v-.5)*.34+(noise(p*40,2)-.5)*.07
    elif kd=='metal': v=noise(p*7,1); t=(v-.5)*.16+(noise(p*30,2)-.5)*.08
    elif kd=='wood': y=p[:,0]*9; t=(noise(p*V(8,3,8),1)-.5)*.2-.28*(y-np.floor(y)<.1)+(noise(p*V(40,5,40),2)-.5)*.16
    elif kd=='chitin': t=(noise(p*8,1)-.5)*.16+(noise(p*24,2)-.5)*.1
    elif kd=='skin': t=(noise(p*8,1)-.5)*.09
    elif kd=='wet': d1,_,c=voro(p*8,4); t=(noise(p*6,1)-.5)*.14-.12*(d1<.2)*(c>.5)
    elif kd=='gel': d1,_,c=voro(p*3.2,4); t=.22*(d1<.11)*(c>.45)+(noise(p*3,1)-.5)*.1
    elif kd=='crys': t=(noise(p*5,1)-.5)*.16+(h3(np.round(n*2.2),3)-.5)*.34+.04
    elif kd=='wrap': y=p[:,1]*13+noise(p*4,2)*2.2; f=y-np.floor(y); t=(h3(np.stack([np.floor(y)]*3,-1),1)-.5)*.18-.3*(f<.16)
    return t
def texture(MT,PI,LP,N,parts):
    tex=np.zeros(MT.shape,F); em=np.zeros(MT.shape,F); M=MT.copy(); kinds=[KIND[n] for n in MN]
    for i,P in enumerate(parts):
        y=np.where(PI==i)
        if not len(y[0]): continue
        p=LP[y]; m=M[y]; n=N[y]; sd=P.seed; pp=p+sd*3.1; t=np.zeros(len(p),F); e=np.zeros(len(p),F)
        o=P.opt
        if 'crack' in o:   # grietas luminosas: (material, densidad, ancho, cobertura, centro, radio)
            gm,fr,wd,cv=o['crack'][:4]; d1,d2,_=voro(pp*fr+noise(pp*9,11)[:,None]*.7,5); c=(d2-d1<wd)&(noise(pp*3,8)>1-cv)
            if len(o['crack'])>4: c&=ln((p-V(*o['crack'][4]))*V(1,1,.6))<o['crack'][5]
            m=np.where(c,MID[gm],m); e=np.where(c,.27+.38*noise(p*9,6),e)
        if 'top' in o:   # recubrimiento por arriba (musgo, nieve): (material, umbral)
            tm,th=o['top']; g=noise(pp*6,3)*.75+noise(pp*15,4)*.35; m=np.where((e<=0)&(n[:,1]*.8+g>th),MID[tm],m)
        if 'spots' in o:   # manchas: (material, frecuencia, radio, cobertura)
            tm,fr,rd,cv=o['spots']; d1,_,c=voro(pp*fr,6); m=np.where((e<=0)&(d1<rd)&(c<cv),MID[tm],m)
        if 'low' in o: tm,yy=o['low']; m=np.where(p[:,1]+.03*np.sin(p[:,0]*22)<yy,MID[tm],m)
        if 'front' in o: tm,f=o['front']; m=np.where(f(p),MID[tm],m)
        if 'edge' in o: tm,q,w=o['edge']; m=np.where(q.d(p)>-w,MID[tm],m)
        if 'seam' in o:   # élitros y placas: (ancho de la raya central, bandas en z, desfase)
            w,fz,fo=o['seam']; t=t-.32*(np.abs(p[:,0])<w)*(n[:,1]>-.3); b=p[:,2]*fz+fo+np.abs(p[:,0])*.8; t=t+(-.26*((b-np.floor(b))<.13)+.1*((b-np.floor(b))>.8))*(fz>0)
        if 'veta' in o: t=t-.2*(np.abs(((p-P.pr[0].c)@(P.pr[0].R if getattr(P.pr[0],'R',None) is not None else I3))[:,0])<.01)
        for u in np.unique(m):
            k=m==u; kd=kinds[u]
            if kd=='glow':
                k2=k&(e<=0)
                if k2.any(): e[k2]=np.clip(P.opt.get('e',.72)+.22*n[k2,2]-.12+(noise(p[k2]*12,3)-.5)*.3+P.opt.get('de',0),.12,.99)
            elif kd=='orb':   # núcleo mágico: centro blanco, borde oscuro
                c=P.pr[0]; q=(p[k]-c.c)/c.r; e[k]=np.clip(.98-1.0*np.hypot(q[:,0],q[:,1])+(noise(p[k]*26,3)-.5)*.45,.1,.99)
            else: t[k]=t[k]+tex_kind(kd,pp[k],n[k],sd)
        M[y]=m; tex[y]=t; em[y]=e
    return M,tex,em
# ------- estado de animación y modelo -------
AN=[('idle',4),('walk',8),('atk',8),('hurt',1)]
class St:
    def __init__(s,a,i,n):
        s.a,s.i,s.n=a,i,n; u=i/n; s.u=u; w=TAU*u; s.t=w
        s.st=np.sin(w) if a=='walk' else 0.; s.ct=np.cos(w) if a=='walk' else 0.; s.wk=1. if a=='walk' else 0.; s.s2=np.sin(2*w) if a=='walk' else 0.
        s.br=np.sin(w) if a=='idle' else 0.
        s.wind=[.35,.85,1,1.05,.25,0,0,0][i] if a=='atk' else 0.; s.hit=[0,0,0,0,.8,1,.7,.25][i] if a=='atk' else 0.; s.hurt=1. if a=='hurt' else 0.
        s.flash=.45 if a=='hurt' else 0; s.gl=s.wind*.8+s.hit*.4+.2*s.br
    def sn(s,ph=0,k=1): return float(np.sin(s.t*k+ph))   # onda continua en cualquier animación
class Mdl:
    def __init__(M): M.B={'w':(I3,V(0,0,0))}; M.P=[]; M.L=[]; M.dy=0; M.yaw={'down':0,'left':-1.05,'up':np.pi}; M.tilt=.24; M.alpha=None
    def bone(M,n,par,off=(0,0,0),rot=I3): R,o=M.B[par]; M.B[n]=((R@rot).astype(F),(R@V(*off)+o).astype(F)); return n
    def add(M,bone,mt,prims,k=0,disp=0,df=9,**opt):
        prims=[q for p in (prims if isinstance(prims,list) else [prims]) for q in (p if isinstance(p,list) else [p])]   # admite chain() dentro de la lista
        P=Part(bone,mt,prims,k,0,disp,df); P.seed=len(M.P); P.opt=opt; M.P.append(P); return P
    def light(M,bone,p,r,i,col): M.L.append((bone,p,r,i,col))
    def ground(M,pts): M.dy=-min(float((M.B[b][0]@V(*p)+M.B[b][1])[1]) for b,p in pts)
REG={}
# ------- estilos «Poligonal» y «Tallado»: cualquier modelo pasa a caras planas (8.24) -------
class Con:   # sólido convexo de caras planas
    R=None
    def __init__(s,c,N,h,br,mat=None): s.c=V(*c); N=np.array(N,F); k=ln(N); s.N=N/k[:,None]; s.h=np.array(h,F)/k; s.bc=s.c; s.br=br; s.mat=mat
    def d(s,p): return ((p-s.c)@s.N.T-s.h).max(-1)
def Pri(a,b,ra,rb,n=6,fl=1.,g=0.,mat=None):   # prisma de n caras de a (radio ra) a b (radio rb); fl = fondo/ancho; g = giro
    a,b=V(*a),V(*b); L=float(ln(b-a)); M_=look(b-a,(0,0,1)) if abs((b-a)[1])>.5*L else look(b-a); t=np.arange(n)*TAU/n+g; k=(rb-ra)/L; N=[]; h=[]
    for u in t: N.append(M_@V(np.cos(u),-k,np.sin(u)/fl)); h.append((ra+rb)/2)
    N+=[M_@V(0,1,0),M_@V(0,-1,0)]; h+=[L/2,L/2]; return Con((a+b)/2,N,h,float(np.hypot(L/2,max(ra,rb)*max(1,fl)))*1.25+.01,mat)
def Bol(c,r,n=7,g=0.,mat=None,cp=(.0,.85),R0=None):   # bola de pocas caras
    N=[]
    for la in (-cp[1],cp[0],cp[1]):
        for k in range(n): u=(k+(.5 if la==cp[0] else 0))*TAU/n+g; N.append(V(np.cos(la)*np.cos(u),np.sin(la),np.cos(la)*np.sin(u)))
    N+=[V(0,1,0),V(0,-1,0)]; h=[float(ln(q*V(*r))) for q in N]; N=[q if R0 is None else R0@q for q in N]; return Con(c,N,h,max(r)*1.2,mat)
def _plano(q):
    n=lambda r: 4 if r<.05 else 5 if r<.12 else 6 if r<.3 else 7
    if type(q) is Ell and q.br>.035: r=q.r*.97; return Bol(q.c,r,n(q.br),.25,q.mat,(.05,.95),q.R)
    if type(q) is Cap and max(q.ra,q.rb)>.02:   # cápsula: prisma alargado por sus dos puntas
        u=q.b-q.a; L=float(ln(u))
        if L<.4*max(q.ra,q.rb): r=max(q.ra,q.rb); return Bol((q.a+q.b)/2,(r,r+L/2,r),n(r),.25,q.mat)
        u=u/L; k=(q.rb-q.ra)/L; ea,eb=q.ra*.7,q.rb*.7; return Pri(q.a-u*ea,q.b+u*eb,max(.004,(q.ra-k*ea)*.97),max(.004,(q.rb+k*eb)*.97),n(max(q.ra,q.rb)),1.,.3,q.mat)
    if type(q) is Cone and not q.wav and abs(q.L)>.04: return Pri(q.a,q.b,max(.004,q.ra),max(.004,q.rb),n(max(q.ra,q.rb)),1.,.3,q.mat)
    return q
def facetar(M):
    for P in M.P: P.pr=[_plano(q) for q in P.pr]; P.k*=.12; P.disp*=.3 if M.fin=='talla' else 0
def modelo(id,**k):
    def d(f): REG[id]=(f,k); return f
    return d
def build(id,a,i,n): M=Mdl(); M.id=id; s=St(a,i,n); REG[id][0](M,s); M.flash=s.flash; M.fin=os.environ.get('FIN') or REG[id][1].get('fin'); M.fin in ('poli','talla') and facetar(M); return M
def shot(M,d,W,H,ppu,cx,base,SS=3):
    T=Rx(M.tilt)@Ry(M.yaw[d]); up=V(0,M.dy,0); B={k:((T@R).astype(F),(T@(o+up)).astype(F)) for k,(R,o) in M.B.items()}
    buf=render(M.P,B,W,H,ppu,cx,base,SS); g=[]
    for b,p,r,i,col in M.L: R,o=B[b]; c=R@V(*p)+o; g.append((cx+c[0]*ppu,base-c[1]*ppu,c[2],r,i*(1 if (R@V(0,0,1))[2]>-.2 else .25),col))
    return Image.fromarray(compose(buf,M.P,W,H,SS,ppu,texture,g,M.flash,fin=getattr(M,'fin',None))[0])
def fit(id,tw,th):   # px por unidad para que el reposo de frente (o el perfil) ocupe lo que el dibujo de antes
    k=REG[id][1]; M=build(id,'idle',0,4); im=np.array(shot(M,k.get('fitdir','down'),260,240,40,130,200,1))[...,3]>0; y,x=np.where(im); w,h=np.ptp(x)+1,np.ptp(y)+1
    if 'alto' in k: return 40*k['alto']/h   # humanos: alto exacto del dibujo de frente, en píxeles
    return 40*float(np.sqrt(tw*th/(w*h)))*k.get('sc',1)
# materiales comunes
mat('oro','35191a 6b361f a5612a d9942f f6c74f fff0a6 fffbe0','metal'); mat('forro','6a1428','cloth'); mat('hierro','14141f 262838 414458 656a80 9096aa c3c9d6 f2f6fa','metal'); mat('acero','20243a 3b4460 63708e 92a0b8 c0cbd8 e8eff5 ffffff','metal')
mat('rubi','d8203c','crys'); mat('esme','18a050','crys'); mat('zafi','2a60d8','crys'); mat('amat','8a3ad8','crys'); mat('lunar','fff0d8'); mat('blanco','9aa0b8 c8ccdc f0f0f6 ffffff'); mat('tinta','0c0810 16101c 241a2c 3a2c44'); mat('colm','5a4650 8c7672 bfa898 e6d6bc fbf3dc fffff0','horn'); mat('garra','17141f 2a2836 454457 6c6f82 9ea6b4 dbe4ea','horn')
mat('madera','6e4526','wood'); mat('cuero','5a3422','skin'); mat('ojon','10232e 1c4450 2f7078 58b0b0'); mat('rizo','7f8cc4 98a5d6 aab6e2'); mat('rubor','f08ac0')
