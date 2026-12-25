# Piezas compartidas por las familias 04 en adelante: patas con apoyo real, alas, cadenas, capas, armas.
from px3d import *
from modelos_01_blobs import corona
from modelos_02_golems import golem,dedos
AMB=(255,190,60); PUR=(190,90,255); AZU=(90,190,255); TEAL=(70,255,205); ROJ=(255,70,50); VER=(110,255,120)
mat('ojr','8a1010 e02828 ff8070 ffe0d0','glow'); mat('ojv','5a28b8 b070ff f0d8ff ffffff','glow'); mat('ojg','1a6ac8 3cb0f8 a0ecff ffffff','glow'); mat('oja','a85a08 f0a818 ffe068 fffbd0','glow'); mat('ojverde','20a040 60f070 d0ffc8','glow'); mat('boca','4a0a14 7a1a24 a83238 d05a58','wet')
def loc(M,b,p): R,o=M.B[b]; return np.linalg.solve(R.astype(float),(V(*p)-o).astype(float)).astype(F)   # punto del mundo en coordenadas del hueso
def ojos(M,b,L,mt='ojr',e=.6,mir=True):
    for q in L:
        x,y,z,r=q[:4]; ry=q[4] if len(q)>4 else r
        for k in ((-1,1) if mir and x else (1,)): M.add(b,mt,Ell((k*x,y,z),(r,ry,r*.7)),0,e=e)
def ojo(M,b,x,y,z,r,iris='tinta',blanco='blanco',k=None,giro=.5):   # ojo grande con brillo
    for q in ((-1,1) if k is None else (k,)): M.add(b,iris,Ell((q*x,y,z),(r,r*1.15,r*.75))); M.add(b,blanco,Ell((q*x-r*.25,y+r*.45,z+r*.55),(r*.36,r*.36,r*.3)))
def cuad(M,s,h=.55,rear=.35,z=.4,bob=.03):   # cuerpo de cuadrúpedo mirando a +z
    return M.bone('b','w',(0,h+.02*s.br+bob*abs(s.st)*s.wk+.1*s.wind-.05*s.hit-.05*s.hurt,z*s.hit-.12*s.wind-.12*s.hurt),Rx(-rear*s.wind+.14*s.hit-.18*s.hurt)@Rz(.035*s.st))
def pata(M,s,b,mt,H,x,z,ph,r=.08,bend=-1,pie=None,gar=None,sg=(.5,.85),alza=0,r2=None,pz=.1,ng=3,paso=.16,largo=.14):
    """pata de H (cadera en coords del hueso) a un pie apoyado en el suelo en (x,0,z) del mundo; bend: rodilla hacia -z/+z"""
    R,o=M.B[b]; r2=r2 or r*.7; pie=pie or mt; lf=max(0,np.sin(s.t+ph))*.15*s.wk; dz=-paso*np.cos(s.t+ph)*s.wk; q=alza*s.wind; h=alza*s.hit
    w=V(x,pz*.62+lf+.42*q+.12*h*(s.i<5),z+dz+.14*q+.38*h); E=loc(M,b,w); H=V(*H); m=(H+E)/2; d=E-H; L=max(float(ln(H-V(0,o[1]*sg[1]*0,0)-E)),1e-3); T=(o[1]+abs(H[1])*0)*sg[1]+.02; T=max(T,L*1.03); off=np.sqrt(max((T/2)**2-(L/2)**2,0)); n=np.cross(d,V(1,0,0)); n=n/max(ln(n),1e-3); n=n*(1 if n[2]>0 else -1)*bend; K=m+n*min(off,.24)
    M.add(b,mt,[Cap(H,K,r*1.35,r),Cap(K,E,r,r2)],.03); f=M.bone(f'pf{len(M.P)}','w',tuple(w-V(0,pz*.62,0)),Rx(-.5*lf*5*.3)); M.add(f,pie,Ell((0,pz*.6,largo*.35),(r2*1.5,pz*.62,largo)))
    if gar: [M.add(f,gar,Cap((r2*1.0*u,pz*.45,largo*1.05),(r2*1.15*u,pz*.12,largo*1.5),r2*.4,.006)) for u in np.linspace(-1,1,ng)]
    return f
def cuatro(M,s,mt,W=.24,Zf=.36,Zh=-.38,y=(-.02,.0),r=.09,rh=None,pie=None,gar=None,alza=1,bf=1,bh=-1,ex=1.1,**k):
    for sd in (-1,1):
        ph=0 if sd>0 else np.pi; pata(M,s,'b',mt,(sd*W,y[0],Zf),sd*W*ex,Zf+.04,ph,r,-bf,pie,gar,alza=alza*(1 if sd>0 else .7),**k); pata(M,s,'b',mt,(sd*W*.95,y[1],Zh),sd*W*ex,Zh-.02,ph+np.pi,(rh or r*1.15),bh*-1*-1,pie,gar,**k)
def cola(M,b,mt,p,f,n=8,r0=.1,r1=.02,**o): P=lambda t:tuple(V(*p)+V(*f(t))); pr=chain(P,n,r0,r1); M.add(b,mt,pr,.03,**o); return P
def ala(M,s,k,p,mt,mt2=None,L=.9,n=8,par='b',base=.35,am=.3,swp=.5,w=.075,ah=-1.75,at=.35,vel=1,hueso=None,sec=.55,cl=1.):
    """ala emplumada en el plano XY del hueso; ah: ángulo de la pluma interior, at: de la punta"""
    fl=am*(np.sin(s.t*vel) if s.a!='idle' else .35*np.sin(s.t))+.55*s.wind-.75*s.hit-.2*s.hurt; c=M.bone(f'al{k}{len(M.P)}',par,p,Ry(k*swp)@Rz(k*(base+fl)))
    arm=lambda t:V(k*L*(.42*t),L*(.2*np.sin(t*1.9)),0); hu=hueso or mt2 or mt; M.add(c,hu,[Cap(arm(i/4),arm((i+1)/4),L*(.085-.012*i),L*(.075-.012*i)) for i in range(4)],.02)
    for j in range(n):
        t=j/(n-1); a=(ah+(at-ah)*t**1.15)+.12*fl*(1-t); ln_=L*(.42+.34*t)*(1 if t<.95 else .92)*cl; o=arm(.12+.88*t); d=V(k*np.cos(a),np.sin(a),0); q=o+d*ln_*.5; M.add(c,mt,Ell(tuple(q+V(0,0,-.03-.006*j)),(ln_*.55,w*L,.022),None,Rz(np.arctan2(d[1],d[0]))),0,.012,12)
    if mt2 is not None:
        for j in range(n-1):
            t=j/(n-2); a=(ah+(at-ah)*t**1.1)+.12*fl*(1-t); ln_=L*(.42+.34*t)*sec*cl; o=arm(.1+.86*t); d=V(k*np.cos(a),np.sin(a),0); q=o+d*ln_*.45; M.add(c,mt2,Ell(tuple(q+V(0,0,.012)),(ln_*.52,w*L*.95,.026),None,Rz(np.arctan2(d[1],d[0]))),0,.01,12)
    return c
def membrana(M,s,k,p,mt,hu,L=1.,par='b',base=.3,am=.3,swp=.5,vel=1,garra='colm'):
    fl=am*(np.sin(s.t*vel) if s.a!='idle' else .35*np.sin(s.t))+.5*s.wind-.7*s.hit-.2*s.hurt; c=M.bone(f'al{k}{len(M.P)}',par,p,Ry(k*swp)@Rz(k*(base+fl))); q=lambda x,y:(k*x*L,y*L)
    A=[(0,0),(.3,.42),(1.02,.34),(.98,-.05),(.86,.0),(.74,-.3),(.6,-.14),(.44,-.42),(.32,-.2),(.12,-.34),(0,-.2)]; M.add(c,mt,Poly([q(*a) for a in A],.01,(0,0,0),None,None,0,0,.006))
    P=lambda x,y,z=.0:(k*x*L,y*L,z); M.add(c,hu,[Cap(P(0,0),P(.3,.42),.055*L,.045*L),Cap(P(.3,.42),P(1.02,.34),.042*L,.016*L)],.01); [M.add(c,hu,Cap(P(.3,.42),P(x,y),.026*L,.008*L)) for x,y in ((.98,-.05),(.74,-.3),(.44,-.42))]; M.add(c,garra,Cap(P(.3,.44),P(.27,.56),.028*L,.006)); return c
def capa(M,b,mt,s,p=(0,.75,-.2),w=.5,L=1.1,forro='forro',borde=None,ab=.9,cola_=True):   # capa que cuelga por la espalda, ondea al andar
    sw=.16*s.wk+.3*s.hit+.1; c=M.bone(f'cp{len(M.P)}',b,p,Rx(.1+sw+.07*np.sin(s.t))); n=6; pts=[(-w*.62,0)]+[(-w-ab*.1*0+(2*w)*i/n,-L+.05*np.sin(i*2.4+s.t)+(.06 if i%2 else 0)) for i in range(n+1)]+[(w*.62,0)]
    M.add(c,mt,Poly(pts,.022,(0,0,0),None,None,.5*ab,0,.01),0,.02,6); borde and M.add(c,borde,Poly([(x,y) for x,y in pts[1:-1]]+[(x*.97,y+.09) for x,y in pts[-2:0:-1]],.03,(0,0,0),None,None,.5*ab,0,.008)); return c
def picos(M,b,mt,L,**o): [M.add(b,mt,Cry(a,e,r,m=.3),0,**o) for a,e,r in L]
