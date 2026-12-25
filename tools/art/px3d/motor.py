# Escultor -> pixel art (8.23): piezas SDF por hueso, luz fija, paleta corta por material, contornos por profundidad.
# Ver LEEME.md. Los modelos están en modelos_*.py; `hornear.py` saca los atlas.
import numpy as np
from PIL import Image
F=np.float32
def Rx(a): c,s=np.cos(a),np.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]],F)
def Ry(a): c,s=np.cos(a),np.sin(a); return np.array([[c,0,s],[0,1,0],[-s,0,c]],F)
def Rz(a): c,s=np.cos(a),np.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1]],F)
V=lambda *a: np.array(a,F)
ln=lambda v: np.sqrt((v*v).sum(-1))
def h3(i,s=0):
    i=i.astype(np.int64); n=(i[...,0]*374761393+i[...,1]*668265263+i[...,2]*2147483647%1000003*1274126+s*97531)&0xffffffff
    n=((n^(n>>13))*1274126177)&0xffffffff; return ((n^(n>>16))&0xffff).astype(F)/65535
def noise(p,s=0):
    i=np.floor(p); f=p-i; f=f*f*(3-2*f); r=0
    for a in (0,1):
        for b in (0,1):
            for c in (0,1):
                w=(f[...,0] if a else 1-f[...,0])*(f[...,1] if b else 1-f[...,1])*(f[...,2] if c else 1-f[...,2]); r=r+w*h3(i+np.array([a,b,c]),s)
    return r
def voro(p,s=0):   # distancia a la 1a y 2a celda + id
    i=np.floor(p); d1=np.full(p.shape[:-1],9,F); d2=d1.copy(); idc=np.zeros_like(d1)
    for a in (-1,0,1):
        for b in (-1,0,1):
            for c in (-1,0,1):
                q=i+np.array([a,b,c]); o=np.stack([h3(q,s+1),h3(q,s+2),h3(q,s+3)],-1); d=ln(q+o-p); near=d<d1
                d2=np.where(near,d1,np.minimum(d2,d)); idc=np.where(near,h3(q,s+4),idc); d1=np.where(near,d,d1)
    return d1,d2,idc
# primitivas (en coordenadas del hueso)
class Ell:
    def __init__(s,c,r,mat=None,R=None): s.c=V(*c); s.r=V(*r); s.mat=mat; s.R=R; s.bc=s.c; s.br=max(r)
    def d(s,p):
        q=p-s.c
        if s.R is not None: q=q@s.R
        k0=ln(q/s.r); k1=ln(q/(s.r*s.r))+1e-6; return k0*(k0-1)/k1
class Cap:
    def __init__(s,a,b,ra,rb,mat=None): s.a=V(*a); s.b=V(*b); s.ra=ra; s.rb=rb; s.mat=mat; s.bc=(s.a+s.b)/2; s.br=float(ln(s.b-s.a))/2+max(ra,rb)
    def d(s,p):
        ba=s.b-s.a; h=np.clip(((p-s.a)@ba)/max(float(ba@ba),1e-6),0,1); return ln(p-s.a-h[...,None]*ba)-(s.ra+(s.rb-s.ra)*h)
class Box:
    def __init__(s,c,b,r,mat=None,R=None): s.c=V(*c); s.b=V(*b)-r; s.r=r; s.mat=mat; s.R=R; s.bc=s.c; s.br=float(ln(V(*b)))
    def d(s,p):
        q=p-s.c
        if s.R is not None: q=q@s.R
        q=np.abs(q)-s.b; return ln(np.maximum(q,0))+np.minimum(q.max(-1),0)-s.r
class Dia:   # gema octaédrica
    def __init__(s,c,r,mat=None): s.c=V(*c); s.r=V(*r); s.mat=mat; s.bc=s.c; s.br=max(r); s.k=float(1/ln(1/s.r)); s.R=None
    def d(s,p): return (np.abs(p-s.c)/s.r).sum(-1)*s.k-s.k
class Tor:
    def __init__(s,c,R0,r,mat=None,R=None): s.c=V(*c); s.R0=R0; s.r=r; s.mat=mat; s.R=R; s.bc=s.c; s.br=R0+r
    def d(s,p):
        q=p-s.c
        if s.R is not None: q=q@s.R
        return np.sqrt((np.hypot(q[...,0],q[...,1])-s.R0)**2+q[...,2]**2)-s.r
class Part:
    def __init__(s,bone,mat,prims,k=.04,moss=0,disp=0,df=9,lod=1): s.bone=bone; s.mat=mat; s.pr=prims; s.k=k; s.moss=moss; s.disp=disp; s.df=df
    def map(s,p,want=False,sub=None):   # sub = piezas que pueden tocar estos rayos (las demás no cambian el resultado)
        d=None
        for i in (range(len(s.pr)) if sub is None else sub):
            q=s.pr[i]
            e=q.d(p)
            if d is None: d=e; m=np.full(e.shape,i); near=e
            else:
                m=np.where(e<near,i,m); near=np.minimum(near,e)
                if s.k>0: h=np.clip(.5+.5*(d-e)/s.k,0,1); d=d+(e-d)*h-s.k*h*(1-h)
                else: d=np.minimum(d,e)
        if s.disp:   # el relieve solo se calcula cerca de la superficie
            c=d<s.disp*2; e=d-s.disp*.65; e[c]=d[c]-s.disp*(noise(p[c]*s.df,7)-.35); d=e
        return (d,m) if want else d
def _bloque(P,pi,R,o,sc,zc,s,cx,base,ix0,ix1,iy0,iy1,sub,Z,N,PI,MT,LP):
    X,Y=np.meshgrid((np.arange(ix0,ix1)+.5-cx)/s,(base-np.arange(iy0,iy1)-.5)/s); sh=X.shape
    ro=np.stack([X,Y,np.full(sh,zc)],-1).reshape(-1,3).astype(F)-o; ro=ro@R/sc**2; rd=(V(0,0,-1)@R)/sc**2
    t=np.zeros(len(ro),F); act=np.arange(len(ro)); hit=np.zeros(len(ro),bool)
    for _ in range(70):
        if not len(act): break
        d=P.map(ro[act]+t[act,None]*rd,False,sub); t[act]+=d*.8*sc; ok=d*sc<.0025; hit[act[ok]]=True; act=act[(~ok)&(t[act]<4)]
    ii=np.where(hit)[0]
    if not len(ii): return
    p=ro[ii]+t[ii,None]*rd; z=zc-t[ii]; fy=ii//sh[1]+iy0; fx=ii%sh[1]+ix0; vis=z>Z[fy,fx]; p,z,fy,fx=p[vis],z[vis],fy[vis],fx[vis]
    if not len(p): return
    _,m=P.map(p,True,sub); e=.006; n=np.zeros_like(p)
    for k in ([1,-1,-1],[-1,-1,1],[-1,1,-1],[1,1,1]): k=V(*k); n+=k*P.map(p+e*k,False,sub)[:,None]
    n/=ln(n)[:,None]+1e-6
    Z[fy,fx]=z; N[fy,fx]=n@R.T/sc; PI[fy,fx]=pi; LP[fy,fx]=p
    mats=np.array([MID[q.mat or P.mat] for q in P.pr]); MT[fy,fx]=mats[m]
def render(parts,bones,W,H,ppu,cx,base,SS=3):
    """devuelve buffers a SS× : depth, normal, part id, mat, posición local"""
    w,h=W*SS,H*SS; Z=np.full((h,w),-9,F); N=np.zeros((h,w,3),F); PI=np.full((h,w),-1); MT=np.full((h,w),-1); LP=np.zeros((h,w,3),F); s=ppu*SS
    for pi,P in enumerate(parts):
        R,o=bones[P.bone]; sc=float(ln(R[:,0])); x0=y0=1e9; x1=y1=-1e9; zc=-9; 
        for q in P.pr:
            c=R@q.bc+o; r=(q.br+P.disp)*sc+.02; x0=min(x0,c[0]-r); x1=max(x1,c[0]+r); y0=min(y0,c[1]-r); y1=max(y1,c[1]+r); zc=max(zc,c[2]+r)
        ix0=max(0,int(cx*SS+x0*s)); ix1=min(w,int(cx*SS+x1*s)+2); iy0=max(0,int(base*SS-y1*s)); iy1=min(h,int(base*SS-y0*s)+2)
        if ix1<=ix0 or iy1<=iy0: continue
        # por bloques: cada rayo solo mira las piezas que caen en su bloque
        many=len(P.pr)>3; T=40 if many else 4096; C=np.array([R@q.bc+o for q in P.pr]); Q=np.array([(q.br+P.disp+max(P.k,0)*1.5)*sc+.02 for q in P.pr])
        for by in range(iy0,iy1,T):
            for bx in range(ix0,ix1,T):
                ex,ey=min(ix1,bx+T),min(iy1,by+T); sub=None
                if many:
                    ux0,ux1=(bx-cx*SS)/s,(ex-cx*SS)/s; uy1,uy0=(base*SS-by)/s,(base*SS-ey)/s; sub=np.where((C[:,0]+Q>ux0)&(C[:,0]-Q<ux1)&(C[:,1]+Q>uy0)&(C[:,1]-Q<uy1))[0]
                    if not len(sub): continue
                _bloque(P,pi,R,o,sc,zc,s,cx*SS,base*SS,bx,ex,by,ey,sub,Z,N,PI,MT,LP)
    return Z,N,PI,MT,LP
def hx(l): return np.array([[int(c[i:i+2],16) for i in (0,2,4)] for c in l.split()],float)
PAL={}; MID={}; MN=[]; KIND={}; SHINE=dict(metal=.55,crys=.3,wet=.45,bone=.2,horn=.35,chitin=.4,scale=.22,glass=.6)
DARK=dict(chitin=-.13,metal=-.1,crys=-.1,wet=-.1,bone=-.05,scale=-.08,skin=-.05,cloth=-.04,feather=-.06,fur=-.04,stone=-.02,horn=-.06)
import colorsys
def ramp(base,n=7,sat=1.0,lo=.13,hi=.96):   # rampa con cambio de tono: sombra hacia violeta, luz hacia amarillo
    r,g,b=[int(base[i:i+2],16)/255 for i in (0,2,4)]; h,l,s=colorsys.rgb_to_hls(r,g,b); o=[]
    for i in range(n):
        t=i/(n-1); L=lo+(l-lo)*(t/.58)**1.05 if t<.58 else l+(hi-l)*((t-.58)/.42)**1.25; k=(t-.5)*2; tgt=.72 if k<0 else .14; d=((tgt-h+.5)%1)-.5; H=(h+d*(abs(k)**1.5)*(.16 if s>.12 else .3))%1
        S=min(1,s*sat*(1.05-.25*abs(k))+(.10 if k<0 else 0)); o.append([c*255 for c in colorsys.hls_to_rgb(H,L,S)])
    return np.array(o)
def mat(n,c,kind='plain',**k):
    if n in MID: return n
    MID[n]=len(MN); MN.append(n); KIND[n]=kind; PAL[n]=hx(c) if ' ' in c else ramp(c,**k); return n
def blur(a,r):
    for ax in (0,1):
        c=np.cumsum(np.pad(a,[(r+1,r) if i==ax else (0,0) for i in range(2)],mode='edge'),ax); n=a.shape[ax]; k=2*r+1
        a=(np.take(c,range(k,k+n),ax)-np.take(c,range(0,n),ax))/k
    return a
def shift(a,dy,dx,fill):
    o=np.full_like(a,fill); H,W=a.shape[:2]; o[max(0,dy):H+min(0,dy),max(0,dx):W+min(0,dx)]=a[max(0,-dy):H+min(0,-dy),max(0,-dx):W+min(0,-dx)]; return o
LIGHT=V(-.52,.68,.52); LIGHT/=ln(LIGHT); RIM=V(.8,.25,-.35); RIM/=ln(RIM)
BAY=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16
def acabado(fin,tex,MT,PI,LP,N,on):   # otra textura de superficie sobre el mismo modelo (ver LEEME.md)
    if fin in ('anime','poli'): return tex*0,None
    if fin=='retro': return tex*.35,None
    if fin=='talla': return tex*.8,None
    p=LP[on]+PI[on][:,None]*1.7; n=N[on]; t=tex.copy(); kd=np.array([KIND.get(q,'') for q in MN])[MT[on]]
    if fin=='pincel':   # pinceladas: manchas alargadas con su propio tono
        d1,d2,c=voro(p*V(13,7,13)+noise(p*6,3)[:,None]*.9,21); _,_,c2=voro(p*V(24,13,24)+noise(p*9,5)[:,None],22); t[on]=t[on]*.25+(c-.5)*.24+(c2-.5)*.13; j=np.zeros(tex.shape,F); j[on]=c-.5; return t,j
    e=np.zeros(len(p),F); ang=np.arctan2(p[:,0],p[:,2])*.22   # 'material': cada cosa con su tejido
    k=kd=='metal'; q=p[k]
    if len(q): d1,d2,c=voro(q*17,4); sc=np.abs(noise(q*V(9,30,9)+q[:,[1]]*22,8)-.5); e[k]=(c-.5)*.3+(.4-d1)*.3-.22*((sc<.02)&(noise(q*5,6)>.55))
    k=(kd=='cloth')|(kd=='feather'); q=p[k]; a=ang[k]
    if len(q): u=np.floor(a/.026); v=np.floor(q[:,1]/.034); e[k]=.15*(((u+v)%2)-.5)+(noise(q*V(9,2.2,9),1)-.5)*.3
    k=(kd=='skin')&np.isin(MT[on],[MID[z] for z in MID if z.startswith('cue')]); q=p[k]
    if len(q): d1,d2,c=voro(q*22,9); e[k]=(c-.5)*.16-.24*(d2-d1<.1)
    k=(kd=='horn')|(kd=='bone'); q=p[k]
    if len(q): e[k]=-.2*(np.abs(noise(q*V(18,5,18),1)-.5)<.05)
    t[on]=np.where(e!=0,e,t[on]); return t,None
def compose(buf,parts,W,H,SS,ppu,texture,glowpts=(),flash=0,out=(16,10,20),alpha=None,fin=None):
    Z,N,PI,MT,LP=buf; on=PI>=0; s=ppu*SS; jit=None
    MT,tex,emis=texture(MT,PI,LP,N,parts)
    if fin: tex,jit=acabado(fin,tex,MT,PI,LP,N,on)
    # oclusión y sombra en espacio de pantalla
    Zf=np.where(on,Z,-1.2); ao=0
    for r,wt in ((int(.05*s),.9),(int(.14*s),.8),(int(.3*s),.4)): ao=ao+wt*np.clip((blur(Zf,max(1,r))-Zf)*2.2,0,.6)
    shd=np.zeros_like(Z)
    for k in range(1,12):
        q=k*.05; dx=int(round(-LIGHT[0]*q*s)); dy=int(round(LIGHT[1]*q*s)); oc=shift(Zf,dy,dx,-9)-(Zf+LIGHT[2]*q); shd=np.maximum(shd,((oc>.03)&(oc<.9))*1.0)
    shd=blur(shd,2)
    OFF=np.array([DARK.get(KIND.get(n,''),0) for n in MN]+[0]); dif=N@LIGHT; l=.31+OFF[MT]+.5*np.clip(dif,-.35,1)+.1*np.clip(dif,-.5,1)*(OFF[MT]<0)+.12*N[...,1]-.38*ao-.2*shd*np.clip(dif+.2,0,1)
    spec=np.clip(N@((LIGHT+V(0,0,1))/ln(LIGHT+V(0,0,1))),0,1)
    if fin=='anime': lz=(dif>.05)&(shd<.5); pe=np.array([KIND.get(n) in ('feather','fur') for n in MN]+[False])[MT]; l=.22+OFF[MT]*.5+.26*lz+.2*(lz&(dif>.62))-.12*(ao>.45)+.26*(pe&lz&(np.abs(N[...,1]-.52+.12*np.sin(LP[...,0]*70))<.1))
    if fin=='talla': l=l+.04+.24*np.clip(dif-.25,-.7,1)+.07*N[...,1]
    if fin=='poli': l=.34+OFF[MT]*.5+.44*np.clip(dif,-.6,1)+.14*N[...,1]+.08*N[...,2]-.22*ao
    l=l+tex; rim=np.clip(N@RIM,0,1)**2*(N[...,2]<.55)
    kd=np.array([SHINE.get(KIND.get(n,''),0) for n in MN]+[0])[MT]; l=l+(kd*spec**14+.2*rim if fin not in ('anime','poli') else 0 if fin=='poli' else .42*(spec>.985)*(kd>0)+.2*(rim>.45))
    gelm=np.array([KIND.get(n)=='gel' for n in MN]+[False])[MT]
    if gelm.any(): l=np.where(gelm,.4+.15*N[...,1]+.2*np.clip(dif,-1,1)-.16*np.clip(1-N[...,2],0,1)*(N[...,0]>0)+.22*np.clip(-N[...,1]-.1,0,1)+.12*(1-np.clip(N[...,2],0,1))**2+.6*(spec>.972)-.3*ao+tex,l)
    X,Y=np.meshgrid(np.arange(W*SS),np.arange(H*SS)); gl=np.zeros_like(Z); gc=np.zeros(Z.shape+(3,))
    for (gx,gy,gz,gr,gi,col) in glowpts: d2=((X-gx*SS)**2+(Y-gy*SS)**2)/(s*s)+(Z-gz)**2; gg=gi*np.clip(1-np.sqrt(d2)/gr,0,1)**2*np.clip(.6+N[...,2]*.4,0,1); gl+=gg; gc+=gg[...,None]*np.array(col)
    # bajar a 1×: material y pieza por mayoría, luz por media
    blk=lambda a: a.reshape(H,SS,W,SS).swapaxes(1,2).reshape(H,W,-1)
    PB,MB,LB,ZB,EB,GB=map(blk,(PI,MT,l,np.where(on,Z,-9),emis,gl)); CB=[blk(gc[...,k]).mean(-1) for k in range(3)]; CB=np.stack(CB,-1)/np.maximum(GB.mean(-1),1e-4)[...,None]; cov=(PB>=0).mean(-1); solid=cov>=.45
    key=PB*65536+MB; S=np.sort(key,-1); best=S[...,-1].copy(); bc=np.zeros(best.shape)
    for k in range(SS*SS): c=(key==key[...,k:k+1]).sum(-1)*(PB[...,k]>=0); up=c>bc; best=np.where(up,key[...,k],best); bc=np.where(up,c,bc)
    same=(key==best[...,None]); cnt=np.maximum(same.sum(-1),1); L=(LB*same).sum(-1)/cnt; E=(EB*same).sum(-1)/cnt; G=(GB*same).sum(-1)/cnt; ZZ=np.where(solid,np.where(same,ZB,-9).max(-1),-9); P1=np.where(solid,best//65536,-1); M1=np.where(solid,best%65536,-1)
    # líneas interiores: el píxel de detrás se oscurece donde cambia de pieza con salto de profundidad
    line=np.zeros((H,W))
    for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)):
        z2=shift(ZZ,dy,dx,-9); p2=shift(P1,dy,dx,-1); jump=z2-ZZ; line=np.maximum(line,np.where((p2>=0)&(P1>=0)&(jump>.035)&((p2!=P1)|(jump>.12)),np.clip(.6+jump*2,0,1),0))
    img=np.zeros((H,W,4)); 
    for m,n in enumerate(MN):
        ok=M1==m
        if not ok.any(): continue
        R=PAL[n]; nl=len(R); v=np.where(E>0,E,L-line*dict(poli=.1,talla=.26).get(fin,.42)); q=np.clip(np.floor(v*nl),0,nl-1).astype(int)
        if fin=='retro': by=BAY[np.arange(H)[:,None]%4,np.arange(W)[None]%4]; q=np.where(E>0,q,np.clip(np.floor((v*nl-.5)/1.6+by)*1.6+.5,0,nl-1).astype(int))
        # quitar píxeles sueltos de sombra
        for _ in range(0 if fin=='retro' else 1):
            nb=np.stack([np.where(shift(M1,a,b,-1)==m,shift(q,a,b,0),q) for a,b in ((0,1),(0,-1),(1,0),(-1,0))]); lo,hi=nb.min(0),nb.max(0); q=np.where(E>0,q,np.clip(q,lo,hi))
        img[ok,:3]=R[q[ok]]; img[ok,3]=255
        if fin in ('poli','talla'):   # PlayStation 1: color seguido, tramado 4×4 y 5 bits por canal
            u=np.clip(np.where(E>0,E,v),0,.999)*(nl-1); u=u if fin=='poli' else np.where(E>0,u,np.floor(u*2+.5)/2); a=np.floor(u).astype(int); w=(u-a)[...,None]; c=R[a]*(1-w)+R[np.minimum(a+1,nl-1)]*w; img[ok,:3]=(np.floor((c+BAY[np.arange(H)[:,None]%4,np.arange(W)[None]%4][...,None]*10)/10)*10)[ok]
    if jit is not None:   # luz cálida, sombra fría y un tono propio por pincelada
        J=(blk(jit)*same).sum(-1)/cnt; w=np.clip((L-.45)*1.6,-.6,.6)*(E<=0); img[...,:3]=np.where(solid[...,None],(img[...,:3]*(1+J[...,None]*V(.12,.04,-.1))+w[...,None]*V(20,6,-16)).clip(0,255)//6*6,0)
    g=np.clip(np.floor(G*5)/5,0,.75)[...,None]*(E<=0)[...,None]; img[...,:3]=np.where(solid[...,None],img[...,:3]*(1-g*.55)+CB*g*.75,0).clip(0,255)
    if flash: img[...,:3]=np.where(solid[...,None],img[...,:3]*(1-flash)+255*flash,0)
    # contorno exterior oscuro (tinte del material hacia la luz: contorno selectivo)
    ring=np.zeros((H,W),bool)
    for a,b in ((0,1),(0,-1),(1,0),(-1,0)): ring|=shift(solid,a,b,False)
    ring&=~solid; img[ring]=[*out,255]
    if fin in ('anime','pincel','poli','talla'):   # contorno del color de cada pieza, no negro
        C=np.zeros((H,W,3)); c_=np.zeros((H,W))
        for a,b in ((0,1),(0,-1),(1,0),(-1,0)): m1=shift(M1,a,b,-1); C+=np.where((m1>=0)[...,None],np.stack([PAL[n][0] for n in MN])[m1],0); c_+=m1>=0
        img[ring,:3]=(C/np.maximum(c_,1)[...,None])[ring]*(.62 if fin=='anime' else .5)
    return img.round().astype(np.uint8),(M1,P1,E)
