# Jefes humanoides con las proporciones caricaturescas de sus dibujos antiguos (pedido de Sergio, 24 dic 2026): hombros anchos,
# brazos separados, guantes y botas grandes, piernas abiertas, capa rasgada y arma en diagonal. Sustituye a los de modelos_07_gente.py.
from comun import *
from modelos_02_golems import ojos as ojosg
H=np.pi/2
def heroe(M,s,**T):   # arma en la mano kw (-1 = izquierda de quien mira); gesto de ataque y caminata en gestos.py
    from gestos import gesto
    g=T.get; kw=g('kw',-1); w,h,hu=min(1,s.wind),s.hit,s.hurt; al=g('al',1.); sx,sy=g('sx',.42),g('sy',.54); M.ls=g('ls',1.3); M.kw=kw; M.atq,M.andar=gesto(M); q=M.atq; c_=M.andar; wk=s.wk
    # caminata: inclinación, balanceo, zancada, braceo, codo, encogido y bote
    inc,bal,zan,bra,cod,enc,bot={'sigilo':(.3,.02,.62,.18,.95,.09,.0),'marcha':(-.06,.0,.62,.58,.0,-.0,.03),'pesado':(.08,.12,.4,.3,.12,.03,.0),'cojo':(.16,.07,.42,.2,.25,.03,.0),'corre':(.26,.03,.8,.75,1.05,.03,.05)}.get(c_,(.05,.03,.5,.42,0.,0.,0.)); co=wk*max(0,-s.st) if c_=='cojo' else 0
    if c_!='cojo': st=s.st
    else: st=s.st*(1. if s.st>0 else .45)
    tw=kw*.32*w-kw*.42*h; lean=.03+.02*s.br+inc*wk-.16*w+.3*h-.22*hu; ox,oz,ry=0.,.14*h-.06*w-.07*hu,0.; pw,ph,ew,eh,sw_,sh_,pa,ph2=2.5,1.25,.6,-.1,-.13,-.22,0.,0.; du=0.
    if q=='estoc': pw,ph,ew,eh,sw_,sh_=-.95,1.5,1.55,-.28,.1,-.3; tw=kw*.6*w-kw*.55*h; oz=-.12*w+.3*h-.07*hu; lean+=.02*w; du=.05*h
    elif q=='barrido': pw,ph,ew,eh,sw_,sh_=1.25,1.35,.25,-.15,.75,-1.0; tw=kw*.85*w-kw*.95*h; lean+=.2*w-.12*h
    elif q=='alza': pw,ph,ew,eh,sw_,sh_=-.7,2.75,.35,-.1,.15,-.2; lean+=.55*w-.6*h; du=.13*w-.05*h; tw=kw*.45*w-kw*.3*h
    elif q=='salto': pw,ph,ew,eh=2.75,.85,.75,.0; lean+=.2*h; du=.15*h
    elif q=='giro': pw,ph,ew,eh,sw_,sh_=1.2,1.45,.1,-.2,.55,.75; ry=kw*.9*w; tw=kw*.3*w
    elif q=='doble': pw,ph,ew,eh,sw_,sh_=1.9,1.3,1.1,-.1,.35,-.75; tw=0.; lean+=.08*h; du=.05*h
    sal=[.0,.12,.3,.34,.1,0,0,0][s.i] if q=='salto' and s.a=='atk' else 0.   # altura del salto
    if q=='giro' and s.a=='atk': ry=kw*[.45,.85,1.,.6,-1.6,-3.6,-5.2,-6.1][s.i]
    M.giro=ry
    M.bone('root','w',(0,g('hip',.76)-enc*wk-du,oz),Ry(-.1*st+ry)@Rz(.03*s.ct+bal*s.st)@Rx(.0)); M.bone('torso','root',(0,.02,0),Ry(.15*st+tw)@Rx(lean+.1*co)@Rz(-.03*s.ct-bal*.6*s.st+.1*co))
    M.bone('head','torso',(0,g('hy',.76)+.01*s.br,g('hz',.02)),Rx(-.03-.18*h-.12*hu-.7*inc*wk-(.4*w-.45*h if q=='alza' else 0))@Ry(-tw*.9-.1*st)*g('hs',1.))
    for n,k in (('L',-1),('R',1)):
        m=1. if (g('two') or k==kw or q in ('salto','doble')) else .15; hh,ww=h,w
        if q=='doble' and s.a=='atk' and k!=kw: ww=[.3,.8,1,.9,1,.6,0,0][s.i]; hh=[0,0,0,0,.0,.45,1,.5][s.i]   # la otra mano pega después
        elif q=='doble' and s.a=='atk': hh=[0,0,0,.6,1,.55,.2,0][s.i]; ww=[.5,1,1,.3,0,0,0,0][s.i]
        if q in ('giro','barrido') and m<1: m_,m=m,.55
        a=.08-bra*k*st+pw*ww*m+ph*hh*m+.2*hu; e=.28+cod*wk+ew*ww*m+eh*hh*m; sp=g('sp',.5)+.03*s.br+(sw_*ww+sh_*hh)*m+.25*hu
        if m<1 and q=='estoc': a+=.9*w-.9*h; e+=.5*w
        if m<1 and q=='alza': sp+=.4*h
        M.bone('sh'+n,'torso',(k*sx,sy+.012*s.br,0),Rx(-a*.3)@Rz(k*(.05+.3*ww*m))); M.bone('up'+n,'torso',(k*(sx+.03),sy-.05+.012*s.br,0),Rx(-a)@Rz(k*sp)); M.bone('fo'+n,'up'+n,(0,-.31*al,0),Rx(-e)@Rz(-k*sp*.5)); M.bone('ha'+n,'fo'+n,(0,-.32*al,0),I3)
        l=zan*k*st+(.3*h if k!=kw else -.25*h); kn=(.6+enc*3)*max(0,k*s.ct)*wk+enc*3.2*wk+.2*h*(k!=kw); ab=g('ab',.21)
        if q=='estoc': l=zan*k*st+(.62*h if k!=kw else -.5*h)+(-.1*w if k!=kw else .1*w); kn=(.6+enc*3)*max(0,k*s.ct)*wk+enc*3.2*wk+.25*h*(k!=kw)
        elif q=='salto': l+=sal*(2.2 if k!=kw else -.6); kn+=sal*3+.3*h
        elif q in ('alza','doble'): l+=du*2; kn+=du*4.4
        M.bone('th'+n,'root',(k*g('lx',.18),-.03,0),Rx(-l)@Rz(k*ab)); M.bone('sn'+n,'th'+n,(0,-.27*g('ls',1.3),0),Rx(l*.45+kn+.04)@Rz(-k*ab*.8))
    M.ground([('sn'+n,(0,-.385,z)) for n in 'LR' for z in (-.08,.22)]); M.dy+=sal+bot*abs(s.ct)*wk
def mundo(M,b,p,d,up=(0,0,1)): R=M.B[b][0]; R=R/ln(R[:,0]); M.na=getattr(M,'na',0)+1; return M.bone('ar' if M.na==1 else f'ar{M.na}',b,p,R.T@look(d,up))   # hueso con dirección absoluta
def arma(M,s,r=(.78,-.62,.3)):
    k=M.kw; w,h=min(1,s.wind),min(1,s.hit); q=getattr(M,'atq','')
    if q=='doble' and s.a=='atk':
        a=[0,0,0,.6,1,.55,.2,0][s.i]; w=[.5,1,1,.3,0,0,0,0][s.i]; h=a
        if getattr(M,'mano2',0): w=[.3,.8,1,.9,1,.6,0,0][s.i]; h=[0,0,0,0,.0,.45,1,.5][s.i]
    A,B={'estoc':((.18,.02,1),(.02,.0,1)),'barrido':((1.,.15,.1),(-.55,-.06,1.)),'alza':((.35,-.8,-.5),(.05,1.,.4)),'salto':((.12,.75,-.7),(.05,-.55,.85)),'giro':((1.,.05,-.1),(1.,.05,.15)),'doble':((.75,.6,-.2),(-.6,-.25,.8))}.get(q,((.3,.9,-.4),(.1,-.2,1)))
    e=(1-w)*(1-h); d=V(k*r[0],r[1],r[2])*e+V(k*A[0],*A[1:])*w+V(k*B[0],*B[1:])*h
    if q=='giro' and s.a=='atk': d=V(k*r[0],r[1],r[2])*e+Ry(M.giro)@(d-V(k*r[0],r[1],r[2])*e)
    return mundo(M,'ha'+('L' if k<0 else 'R'),(0,-.05,.03),d/ln(d))
def puno(M,n,k,mt,z=1.,ud=None): M.add('ha'+n,mt,[Ell((0,-.05*z,.01),(.095*z,.1*z,.105*z))]+[Cap((x*z,-.035*z,.1*z),(x*z,-.12*z,.075*z),.036*z,.034*z) for x in (-.055,0,.055)]+[Cap((-k*.09*z,-.02*z,.03*z),(-k*.05*z,-.07*z,.12*z),.036*z,.03*z)],.012)
def guante(M,n,mt,ri,r=.115,L=.3,pu=False):
    M.add('fo'+n,mt,Cone((0,-L,0),(0,-.0,0),r*.95,r*1.32),0,.004,9); M.add('fo'+n,ri,[Tor((0,-L+.02,0),r,.024,None,Rx(H)),Tor((0,-.02,0),r*1.3,.024,None,Rx(H))]); pu and M.add('fo'+n,mt,Cap((0,-.03,-.1),(0,.13,-.2),.06,.012))
def pierna(M,n,k,tela,mt,ri,z=1.,rod=True,dedo=0):
    M.add('th'+n,tela,Cap((0,.02,0),(0,-.26*M.ls,0),.135*z,.115*z),0,.008,9); M.add('sn'+n,mt,Cone((0,-.32,0),(0,-.02,0),.105*z,.14*z),0,.004,9); M.add('sn'+n,ri,[Tor((0,-.05,0),.138*z,.022,None,Rx(H)),Tor((0,-.25,0),.112*z,.018,None,Rx(H))]); rod and M.add('sn'+n,ri if rod is True else rod,Ell((0,.02,.1*z),(.085*z,.09,.055)))
    M.add('sn'+n,mt,[Ell((0,-.32,.08),(.125*z,.085,.2*z)),Ell((0,-.34,.17*z),(.12*z,.065,.12*z))],.03)
    for i in range(dedo): M.add('sn'+n,mt,Ell(((i-(dedo-1)/2)*.085*z,-.35,.25*z),(.045*z,.045,.06*z)))
def hombro(M,n,k,mt,ri,r=.21,c=3,pu=None):   # hombrera de láminas
    for i in range(c-1,-1,-1): M.add('sh'+n,mt,Ell((k*(.03+.055*i),.06-.075*i,0),(r*(.98-.04*i),r*.6,r*(1.02-.05*i)),None,Rz(-k*(.15+.2*i)))); M.add('sh'+n,ri,Tor((k*(.045+.06*i),.02-.08*i,0),r*(.97-.04*i),.02,None,Rx(H)@Ry(k*(.3+.2*i))))
    for a,b,q in pu or []: M.add('sh'+n,q if isinstance(q,str) else 'colm',Cap((k*a[0],a[1],a[2]),(k*b[0],b[1],b[2]),.055,.006))
def lienzo(M,b,mt,pts,ri=None,th=.018,**k):   # tela con ribete
    M.add(b,mt,Poly(pts,th,(0,0,0),None,None,k.get('bend',0),0,.01),0,.012,8); ri and M.add(b,ri,[Cap((x0,y0,k.get('bend',0)*x0*x0),(x1,y1,k.get('bend',0)*x1*x1),.017,.017) for (x0,y0),(x1,y1) in zip(pts[1:-1],pts[2:])])
def faldas(M,s,mt,ri,L=.36,A=(-.75,.75,-1.75,1.75,-2.7,2.7),r=.2,rasg=0,w=.13):
    for i,a in enumerate(A):
        c=M.bone(f'fa{len(M.P)}','root',(np.sin(a)*r*1.05,.02,np.cos(a)*r*.8),Ry(a)@Rx(-.24-.3*abs(s.st)*(np.cos(a)>.2)-.05*np.sin(s.t+i)-.25*s.hit*(np.cos(a)<0))); q=.07*(1 if i%2 else -1)
        lienzo(M,c,mt,[(-w*.75,.04),(-w,-L*.5)]+([(-w*1.25,-L+q),(-w*.6,-L*.82),(-w*.15,-L-.05-q),(w*.3,-L*.8),(w*1.2,-L-q*.5)] if rasg else [(-w*1.3,-L),(0,-L-.05),(w*1.3,-L)])+[(w,-L*.5),(w*.75,.04)],ri)
def tabardo(M,s,mt,ri,L=.44,w=.1,pico=.06): c=M.bone(f'ta{len(M.P)}','root',(0,.03,.215),Rx(-.1-.35*abs(s.st)-.05*s.sn(1)-.2*s.hit)); lienzo(M,c,mt,[(-w,.04),(-w,-L),(0,-L-pico),(w,-L),(w,.04)],ri,.02); return c
def capa2(M,s,mt,w0=.32,w1=.72,L=1.02,des=0,borde=None,p=(0,.6,-.2),n=8,q=.13,b='torso',seed=1,plie='',bend=.22):
    g=np.random.RandomState(seed); c=M.bone(f'cx{len(M.P)}',b,p,Rx(.05+.16*s.wk+.3*s.hit+.05*np.sin(s.t))@Rz(.02*s.sn(1))); B=[]
    for i in range(n+1): x=-w1+2*w1*i/n; B.append((x+des*(1 if abs(x)<w1 else 1)+.03*np.sin(s.t+i),-L+(q*(.6+.7*g.rand()) if i%2 else 0)+.05*abs(x)+.03*np.sin(s.t+i*.9)))
    pts=[(-w0,0),(-w0*1.25-(w1-w0)*.35+des*.35,-L*.45)]+B+[(w0*1.25+(w1-w0)*.35+des*.35,-L*.45),(w0,0)]; M.add(c,mt,[Poly(pts,.018,(0,0,0),None,None,bend,0,.01)]+[Cap((x*w0,-.02,bend*(x*w0)**2),(x*w1*.92+des,-L*.88,bend*(x*w1+des)**2),.03,.05) for x in np.linspace(-.8,.8,5)],.05,.01,7)
    if borde: M.add(c,borde,[Cap((a[0],a[1],bend*a[0]**2),(d[0],d[1],bend*d[0]**2),.02,.02) for a,d in zip(pts[:-1],pts[1:]) if a[1]<-.01 or d[1]<-.01]); 
    return c
def bufanda(M,mt,r=.21,y=.66,z=.03): M.add('torso',mt,[Tor((0,y,z),r,.085,None,Rx(H-.12)),Tor((0,y+.07,z),r*.82,.07,None,Rx(H+.1)),Ell((0,y-.07,.14),(.17,.09,.12))],.03,.02,8)
def torso(M,mt,b=1.,cin=1.,**o): M.add('torso',mt,[Ell((-.13*b,.48,.02),(.25*b,.2,.21)),Ell((.13*b,.48,.02),(.25*b,.2,.21)),Ell((0,.22,0),(.235*cin,.22,.175))],.08,0,9,**o)
def cinto(M,mt='cuero',ri='oro',r=.225,y=.06): M.add('torso',mt,Tor((0,y,0),r,.05,None,Rx(H))); M.add('torso',ri,[Box((0,y,r+.03),(.065,.055,.03),.01)]); M.add('torso',mt,Box((0,y,r+.055),(.032,.025,.02),.004))
def brazo(M,n,mt,r=.1): M.add('up'+n,mt,Cap((0,.02,0),(0,-.31,0),r*1.08,r*.92),0,.008,9)
def luna(c,R,r0,a0=.7,z=0,n=8): return chain(lambda t:(c[0]+R*np.cos(a0+4*t),c[1]+R*np.sin(a0+4*t),c[2]+z),n,.02,.02,rf=lambda t:.012+r0*np.sin(t*np.pi))
mat('acer2','12141e 262a3a 42485c 646c82 8c94a6 bcc4ce f0f4f8','metal'); mat('bota','08080e 14141c 22222c 353540 50505c 7c7c88','metal'); mat('rojb','c01818 f03828 ff8060','glow'); mat('cuerh','4a3424 8a6c4c c4a47c e8d4ac fcf0d0','horn')
def cuernos(M,b,mt='cuerh',x=.17,y=.16,z=0,R=.15,r=.07,A=2.35,kx=1.15,ky=1.35):   # cuernos en media luna: salen hacia fuera, suben y se cierran
    for k in (-1,1): M.add(b,mt,chain(lambda t:(k*(x+R*kx*np.sin(A*t)),y+R*ky*(1-np.cos(A*t))*.95,z+.02*t),9,r,.008,rf=lambda t:r*(1-t**1.6)+.008),.01)
mat('azulo','0a0b14 151827 22263a 333a54 4e5676','cloth'); mat('sang2','16040a 300814 520f1e 7c1828 a82c36 cc5450','cloth'); mat('pel2','2c2a34 4a4652 6c6872 928e96 b8b4b8 e0dcdc','feather'); mat('piel2','a8643c d89464 f4be8e fcd8ac ffe8c8 fff4e0','skin'); mat('orov','3a1c10 74441a b47c26 e2b03c f8dc78 fff6c0','metal'); mat('cuer2','1e100a 382014 54321e 784c2e a4703e','skin')
@modelo('gruk',sc=1.02)
def f(M,s):
    mat('orc','16280e 26441a 3a6424 548636 78a84e a8d078','skin'); mat('fier','0c0c14 181a28 282c3e 3e4258 5e647c 9298ac','metal'); mat('pielo2','3e2c20 6c5440 a08464 ccb08c ecd8b4 fff4dc','fur')
    heroe(M,s,hs=1.3,sx=.53,sy=.52,sp=.42,hy=.76,hz=.12,al=1.05,lx=.23,ab=.22,ls=1.25); M.add('torso','orc',[Ell((-.2,.46,.02),(.3,.24,.27)),Ell((.2,.46,.02),(.3,.24,.27)),Ell((0,.18,.03),(.33,.26,.26))],.08); M.add('torso','fier',[Ell((-.13,.44,.12),(.2,.15,.19)),Ell((.13,.44,.12),(.2,.15,.19))],.02); M.add('torso','cuer2',[Cap((-.36,.62,.16),(0,.4,.33),.038,.038),Cap((.36,.62,.16),(0,.4,.33),.038,.038),Cap((0,.4,.33),(-.24,.16,.24),.036,.036),Cap((0,.4,.33),(.24,.16,.24),.036,.036)]); M.add('torso','orov',[Tor((0,.4,.36),.06,.024)])
    M.add('torso','cuer2',Tor((0,.02,.02),.315,.06,None,Rx(H))); M.add('torso','colm',[Ell((0,.05,.36),(.09,.075,.045)),Box((0,-.025,.365),(.05,.03,.03),.01)],.015); M.add('torso','tinta',[Ell((x,.05,.4),(.022,.024,.016)) for x in (-.036,.036)]); M.add('root','cuer2',Ell((0,-.02,0),(.29,.16,.22))); faldas(M,s,'sang2',None,.3,(-.7,.7,-1.6,1.6,-2.6,2.6),.27,1,.14); c=tabardo(M,s,'sang2',None,.36,.12,.1)
    for n,k in (('L',-1),('R',1)): brazo(M,n,'orc',.15); M.add('up'+n,'orc',Ell((k*.02,-.13,.02),(.165,.15,.16))); guante(M,n,'cuer2','fier',.145,.27); puno(M,n,k,'orc',1.42); pierna(M,n,k,'negro','cuer2','bota',1.28,'orov' if k<0 else 'bota',3)
    M.add('shL','pielo2',[Ell((-.03,.06,0),(.27,.17,.25))]+[Cap((-.03+np.sin(a)*.18,.04,np.cos(a)*.18),(-.03+np.sin(a)*.34,-.12,np.cos(a)*.31),.075,.015) for a in np.linspace(-2.8,.6,9)],.02,.05,11); hombro(M,'R',1,'fier','orov',.27,3,[((.02,.2,.06),(.06,.42,.1),'colm'),((.17,.14,.06),(.32,.32,.1),'colm'),((.24,.02,.08),(.44,.1,.14),'colm'),((.12,.16,-.12),(.2,.34,-.24),'colm')])
    M.add('head','orc',[Ell((0,.1,0),(.2,.18,.18)),Ell((0,-.03,.06),(.21,.13,.155)),Ell((0,-.01,.17),(.085,.05,.06))],.05); ojosg(M,'head',.085,.08,.18,'rojb',(.038,.024,.02),.4); M.add('head','tinta',[Cap((-.11,-.055,.2),(.11,-.055,.2),.012,.012)]); [M.add('head','colm',Cap((x,-.07,.2),(x*1.15,.03,.235),.03,.008)) for x in (-.1,.1)]; [M.add('head','orc',Cry((k*.18,.06,0),(k*.38,.13,-.05),.055,flat=.6)) for k in (-1,1)]; M.add('head','fier',[Ell((0,.215,-.03),(.215,.145,.2))]); M.add('head','acer2',[Tor((0,.185,-.01),.205,.026,None,Rx(H+.14)),Cap((0,.355,-.03),(0,.17,.2),.028,.024)]); M.add('head','tinta',[Cry((x,.3,-.1),(x*1.6,.42,-.18),.05) for x in (-.08,0,.08)]); cuernos(M,'head','cuerh',.19,.2,0,.14,.08)
    c=arma(M,s,(.82,-.5,.3)); M.add(c,'cuer2',Cap((0,-.18,0),(0,.3,0),.04,.05)); M.add(c,'orov',Tor((0,.3,0),.07,.03,None,Rx(H))); M.add(c,'fier',Cone((0,.3,0),(0,.86,0),.14,.23)); M.add(c,'fier',Ell((0,.86,0),(.225,.08,.225))); [M.add(c,'orov',Cry(tuple(V(np.cos(a)*.13,y,np.sin(a)*.13)*V(1,1,1)),tuple(V(np.cos(a)*(.27+.2*(y-.3)),y+.03,np.sin(a)*(.27+.2*(y-.3)))),.06,m=.2)) for j,y in enumerate((.42,.6,.78)) for a in np.arange(5)*TAU/5+.6*j]; M.add(c,'orov',Cry((0,.88,0),(0,1.04,0),.07,m=.2))
def cadena(M,b,P,N,r=.05,mt='acer2'):
    for i,t in enumerate(np.linspace(0,1,N)): p,q=V(*P(max(0,t-.03))),V(*P(min(1,t+.03))); M.add(b,mt,Tor(tuple(V(*P(t))),r,.02,None,look(q-p,(0,0,1))@(Ry(.35) if i%2 else Ry(H*.8))))
@modelo('desatado',sc=1.03)
def f(M,s):
    mat('ver2','14260f 243f1a 385e26 527e38 74a052 a4c880','skin'); mat('fier','0c0c14 181a28 282c3e 3e4258 5e647c 9298ac','metal')
    heroe(M,s,two=1,hs=1.12,sx=.45,sy=.56,sp=.62,hy=.78,al=1.06,ab=.24,lx=.18); M.add('torso','ver2',[Ell((-.17,.5,.05),(.23,.165,.2)),Ell((.17,.5,.05),(.23,.165,.2))],.02); M.add('torso','ver2',[Ell((0,.55,-.05),(.37,.18,.17)),Ell((0,.24,0),(.22,.24,.17))],.09); M.add('torso','ver2',[Ell((x,y,.15),(.065,.05,.05)) for x in (-.065,.065) for y in (.3,.2,.11)],.0); M.add('torso','ver2',[Cap((0,.62,-.02),(0,.76,.0),.11,.1),Cap((-.33,.58,-.04),(0,.72,-.03),.09,.08),Cap((.33,.58,-.04),(0,.72,-.03),.09,.08)],.05)
    cinto(M,'cuer2','acer2',.23,.03); M.add('root','sang2',Ell((0,0,0),(.25,.15,.19)),0,.01,8); faldas(M,s,'sang2',None,.44,(-.55,.55,-1.5,1.5,-2.5,2.5),.21,1,.16)
    cadena(M,'torso',lambda t:(-.36+.66*t,.62-.52*t,.17+.13*np.sin(np.pi*min(1,t*1.1))),12); cadena(M,'torso',lambda t:(-.36+.66*t,.62-.52*t,-.17-.08*np.sin(np.pi*t)),12); cadena(M,'torso',lambda t:(.38-.2*t,.6-.34*t,.16+.1*np.sin(np.pi*t)),6)
    for n,k in (('L',-1),('R',1)):
        M.add('sh'+n,'ver2',Ell((k*.0,-.0,0),(.17,.165,.17))); brazo(M,n,'ver2',.115); M.add('up'+n,'ver2',Ell((k*.02,-.15,.03),(.125,.12,.125))); M.add('up'+n,'acer2',[Tor((0,-.2,0),.13,.022,None,Rx(H+.3)),Tor((0,-.26,0),.125,.022,None,Rx(H-.25))]); guante(M,n,'fier','acer2',.14,.28); M.add('fo'+n,'acer2',Tor((0,-.16,0),.165,.024,None,Rx(H+.2))); puno(M,n,k,'ver2',1.3); pierna(M,n,k,'negro','bota','bota',1.18,'acer2',3)
        R,o=M.B['fo'+n]; q=R@V(k*.15,-.18,.02)+o; vz=.5*s.hit-.35*s.wind
        for i in range(8 if k>0 else 7): y=float(q[1])-.085*i; M.add('w','acer2',Tor((float(q[0])+k*(.02+.012*i+.02*s.sn(k+i*.4)),max(.05,y)+.05*i*s.hit,float(q[2])+vz*i*.13-.02*i*s.wk),.05,.02,None,Ry(1.2 if i%2 else .3)@Rx(vz*.8)))
    M.add('head','ver2',[Ell((0,.12,0),(.175,.18,.165)),Box((0,.0,.05),(.1,.07,.09),.04)],.05); ojosg(M,'head',.12,.075,.162,'rojb',(.04,.024,.02),.38); M.add('head','ver2',[Cap((k*.02,.155,.175),(k*.13,.185,.13),.022,.018) for k in (-1,1)]+[Ell((0,.085,.175),(.028,.035,.03))]); M.add('head','blanco',Box((0,.012,.155),(.055,.017,.012),.004)); M.add('head','tinta',[Cap((-.06,.035,.155),(.06,.035,.155),.008,.008)]+[Cap((x,.03,.17),(x,-.0,.17),.005,.005) for x in (-.025,0,.025)]); [M.add('head','ver2',Cry((k*.16,.1,0),(k*.27,.17,-.06),.045,flat=.6)) for k in (-1,1)]
    M.add('head','pel2',[Ell((0,.21,-.06),(.18,.14,.16))],0,.01,9); g=np.random.RandomState(4); [M.add('head','pel2',Cap((np.sin(a)*.13,.25+.04*np.cos(a),z),(np.sin(a)*.3+.05,.29+.17*np.cos(a)*q+.04*g.rand(),z-.1-.05*g.rand()),.1,.01),0,.008,9) for z,q,A in ((.1,.9,(-1.1,-.45,.15,.75)),(.02,1.3,(-1.5,-.9,-.3,.35,.95,1.4)),(-.1,1.,(-1.7,-1.1,-.4,.3,1.,1.6))) for a in A]; [M.add('head','pel2',Cap((x,.12,-.15),(x*1.4,-.1,-.2),.08,.015)) for x in (-.1,0,.1)]
@modelo('faraon',sc=1.2)
def f(M,s):
    mat('rubb','780810 c81c20 f04434 ff9070','glow'); mat('sombr2','120c0e 241a1c 3a2c2c 544240 74605a 9a847a','skin'); mat('morad','14081e 28103a 441c5c 682e84 9450ac c488d0','cloth'); mat('venda','4a4038 7c6e60 aca08c d4c8b0 f0e8d4 fffaf0','wrap'); mat('tunf','100e16 201c2a 343044 4c4862 6e6a86','cloth'); mat('nemz','141c40 24346c 3c5498 6484c0','cloth')
    heroe(M,s,hs=1.22,sx=.41,sp=.5,hy=.8,ls=1.25); torso(M,'sombr2',1.,.92); M.add('torso','tinta',[Cap((0,.42,.22),(0,.14,.18),.012,.01)]+[Cap((-.09,y,.19),(.09,y,.19),.009,.009) for y in (.3,.21)]); M.add('torso','orov',[Tor((0,.55,.05),.26,.03,None,Rx(H-.45))]); M.add('torso','orov',Dia((0,.5,.27),(.13,.16,.05))); M.add('torso','rubb',Ell((0,.5,.3),(.06,.075,.04)),0,e=.45); cinto(M,'orov','orov',.225,.07); M.add('torso','rubb',Ell((0,.07,.3),(.055,.055,.03)),0,e=.45); M.add('root','tunf',Ell((0,.02,0),(.24,.15,.18))); faldas(M,s,'tunf','orov',.5,(-.95,.95,-1.9,1.9,-2.75,2.75),.2,0,.14)
    c=tabardo(M,s,'morad','orov',.5,.11,.0); M.add(c,'orov',[Tor((0,-.17,.03),.04,.016),Cap((0,-.21,.03),(0,-.38,.03),.017,.017),Cap((-.055,-.25,.03),(.055,-.25,.03),.017,.017)])
    for n,k in (('L',-1),('R',1)):
        brazo(M,n,'venda',.095); hombro(M,n,k,'negro','orov',.19,3); M.add('sh'+n,'orov',Cap((k*.12,.06,0),(k*.32,.2,0),.075,.01)); guante(M,n,'orov','negro',.105,.28,k>0); puno(M,n,k,'venda',1.02)
        M.add('th'+n,'venda',Cap((0,.02,0),(0,-.26*M.ls,0),.12,.1),0,.008,9); M.add('sn'+n,'venda',[Cap((0,.0,0),(0,-.26,0),.11,.095),Ell((0,-.32,.09),(.12,.075,.18))],.04); M.add('sn'+n,'orov',Tor((0,-.2,0),.105,.024,None,Rx(H)))
    M.add('head','sombr2',[Ell((0,.13,.02),(.155,.17,.16)),Ell((0,.02,.06),(.1,.08,.1))],.05); ojosg(M,'head',.135,.065,.176,'rojb',(.042,.026,.02),.3,False); M.add('head','sombr2',[Ell((0,.09,.185),(.026,.045,.03))]+[Cap((k*.025,.17,.185),(k*.11,.185,.15),.018,.014) for k in (-1,1)]); M.add('head','tinta',Cap((-.04,.035,.17),(.04,.035,.17),.008,.008)); M.add('head','orov',Cap((0,-.03,.15),(0,-.15,.18),.03,.02))
    st=lambda p:(np.floor((p[:,1]*.55+np.hypot(p[:,0],p[:,2]*.3))*19)%2)<1; M.add('head','orov',[Ell((0,.17,-.04),(.235,.175,.215)),Ell((0,.02,-.1),(.29,.2,.13))],.05,0,9,front=('nemz',st)); [M.add('head','orov',Poly([(k*-.02,.22),(k*.09,.2),(k*.25,-.17),(k*.03,-.22)],.05,(k*.13,.02,.0),Ry(-k*.25)),0,0,9,front=('nemz',lambda p:(np.floor(p[:,1]*17)%2)<1)) for k in (-1,1)]; M.add('head','orov',[Tor((0,.215,.0),.215,.03,None,Rx(H-.22)),Cry((0,.2,.21),(0,.4,.25),.065,m=.5)]); M.add('head','rubb',Ell((0,.28,.27),(.026,.034,.02)),0,e=.5)
    capa2(M,s,'morad',.36,.7,1.08,0,None,seed=5); k=M.kw; w,h=min(1,s.wind),min(1,s.hit); d=V(k*(.06+.1*w),1,.04-.25*w+1.1*h); hb='haL' if k<0 else 'haR'; c=mundo(M,hb,(0,-.05,.05),d/ln(d)); M.add(c,'orov',Cap((0,-.62,0),(0,.62,0),.032,.032)); M.add(c,'orov',[Tor((0,y,0),.05,.022,None,Rx(H)) for y in (.6,.5,.2,-.5)]+[Ell((0,-.62,0),(.055,.06,.055))]); M.add(c,'orov',chain(lambda t:(.21*np.cos(np.pi*(.72+1.56*t)*1.),.88+.24*np.sin(np.pi*(.72+1.56*t)),0),12,.02,.02,rf=lambda t:.014+.042*np.sin(t*np.pi)),.01); [M.add(c,'orov',Cap((q*.05,.64,0),(q*.16,.55,0),.03,.012)) for q in (-1,1)]; M.add(c,'rubb',Ell((0,.89,0),(.115,.115,.115)),0,e=.5); M.light(c,(0,.89,.12),.6,.35+.6*s.gl,ROJ)
@modelo('seraviel',sc=1.12)
def f(M,s):
    mat('pervi','08060e 120e1c 1f1830 322748 4c3e68 7c6c9c c0b0dc','metal'); mat('plvi','14082a 2c1050 4c1c80 742cb4 a050dc cc88f8','feather'); mat('plvi2','0c0816 1a1228 2e2044 4c3270','feather'); mat('hojav','6a1cc0 a048f0 d898ff fff0ff','glow'); mat('telv','120a20 241238 3e1e5c 603088 8c50b8','cloth'); mat('lat','342030 6a4c4c a88468 dcbc90 fcecc4','metal')
    heroe(M,s,hs=1.18,sx=.41,sp=.46,hy=.78); torso(M,'pervi',1.,.92); M.add('torso','lat',[Cap((k*.3,.6,.12),(k*.02,.42,.25),.018,.014) for k in (-1,1)]+[Cap((k*.26,.4,.17),(k*.02,.3,.22),.016,.012) for k in (-1,1)]+[Cap((k*.15,.22,.16),(0,.14,.2),.014,.012) for k in (-1,1)]); M.add('torso','ojv',Dia((0,.47,.26),(.075,.1,.05)),0,e=.65); M.light('torso',(0,.47,.42),.5,.45*(1+s.gl),PUR); cinto(M,'pervi','lat',.215,.06); M.add('torso','ojv',Dia((0,.06,.28),(.035,.04,.03)),0,e=.6); M.add('root','telv',Ell((0,.02,0),(.23,.14,.17))); faldas(M,s,'telv','lat',.46,(-.85,.85,-1.8,1.8,-2.7,2.7),.19,0,.12); tabardo(M,s,'telv','lat',.46,.075,.1)
    for n,k in (('L',-1),('R',1)): brazo(M,n,'pervi',.09); hombro(M,n,k,'pervi','lat',.19,3,[((.02,.14,.02),(.05,.34,.03),'colm'),((.14,.1,.02),(.26,.28,.03),'colm')]); guante(M,n,'pervi','lat',.1,.28,True); puno(M,n,k,'negro',1.); pierna(M,n,k,'negro','pervi','pervi',1.,'lat')
    M.add('head','pervi',[Ell((0,.13,0),(.19,.2,.185)),Box((0,.0,.07),(.13,.1,.11),.04)],.04); M.add('head','tinta',Box((0,.1,.16),(.135,.036,.035),.01)); ojosg(M,'head',.105,.068,.2,'ojv',(.042,.022,.02),.35,False); M.add('head','lat',[Cap((0,.33,-.02),(0,.02,.2),.026,.016),Tor((0,.2,0),.19,.022,None,Rx(H-.2))]+[Cap((k*.13,.16,.14),(k*.1,-.08,.15),.016,.012) for k in (-1,1)]); cuernos(M,'head','cuerh',.17,.2,0,.17,.075)
    for k in (-1,1): ala(M,s,k,(k*.14,.56,-.17),'plvi','plvi2',1.35,12,par='torso',base=.22,swp=.3,w=.085,at=-.85,ah=-1.7,am=.2,sec=.55,cl=1.45)
    c=arma(M,s); M.add(c,'negro',Cap((0,-.16,0),(0,.05,0),.032,.032)); M.add(c,'lat',[Cap((0,.08,0),(-.17,.15,0),.04,.012),Cap((0,.08,0),(.17,.15,0),.04,.012),Ell((0,-.19,0),(.045,.05,.045))]); M.add(c,'hojav',Poly([(-.08,.1),(.08,.1),(.1,.3),(.075,.85),(0,1.12),(-.075,.85),(-.1,.3)],.02,rnd=.008),0,e=.5); M.add(c,'hojav',Box((0,.5,0),(.018,.38,.032),.005),0,e=.95); M.light(c,(0,.6,0),.5,.45+.3*s.gl,PUR)
    capa2(M,s,'telv',.26,.42,.96,.0,None,p=(0,.56,-.16),seed=7)
@modelo('coloso',sc=1.04)
def f(M,s):
    mat('hues3','36281e 5e4a38 8c7458 b89c78 dcc6a0 f6e8cc','bone'); mat('cris3','5a0c38 9a2060 d8488c f880b4 ffb4d4 ffe4f0','crys'); B='hues3'; b=lambda q,c,r,z=.03,R=None:M.add(q,B,Box(c,r,z,None,R),0,.004,9); cr=lambda q,L:[M.add(q,'cris3',Cry(a,e,r,m=.3)) for a,e,r in L]
    heroe(M,s,hs=1.12,sx=.5,sy=.56,sp=.4,hy=.84,al=1.08,hip=.9,ls=1.75,lx=.2,ab=.17); M.add('torso','tinta',Ell((0,.44,-.03),(.22,.24,.13))); [b('torso',(0,.6-.115*i,.0),(.3-.035*i,.034,.2-.015*i),.03) for i in range(4)]; b('torso',(0,.45,.2),(.05,.2,.03),.02); [b('torso',(0,.1-.09*i,-.01),(.075,.036,.075)) for i in range(3)]; b('torso',(0,.66,0),(.4,.045,.09)); M.add('torso','cris3',Dia((0,.45,.27),(.11,.17,.07))); M.light('torso',(0,.45,.4),.5,.35*(1+s.gl),(255,110,180)); M.add('root',B,[Box((0,.0,0),(.17,.09,.13),.04),Box((-.17,.07,0),(.09,.06,.1),.03,None,Rz(.5)),Box((.17,.07,0),(.09,.06,.1),.03,None,Rz(-.5)),Box((0,-.1,.04),(.07,.07,.07),.03)],.03); M.add('root','orov',Dia((0,.02,.15),(.055,.045,.03)))
    for n,k in (('L',-1),('R',1)):
        b('sh'+n,(k*.05,.03,0),(.19,.13,.18),.06,Rz(-k*.2)); M.add('sh'+n,'orov',Ell((k*.02,-.05,.18),(.028,.028,.02))); z=1.25 if k>0 else 1; cr('sh'+n,[((k*.04,.1,.02),(k*.08,.1+.38*z,.02),.085*z),((k*.16,.08,.04),(k*.32,.08+.24*z,.06),.075),((k*.2,.0,.06),(k*.42,.12*z,.1),.065),((k*.08,.08,-.1),(k*.16,.3,-.2),.07)]+([((-k*.08,.1,.0),(-k*.14,.34,.0),.06)] if k>0 else []))
        M.add('up'+n,B,[Cap((0,-.02,0),(0,-.27,0),.06,.055),Ell((0,-.31,0),(.09,.08,.09))],.02); b('fo'+n,(0,-.15,0),(.125,.13,.12),.04); M.add('fo'+n,'orov',[Tor((0,-.27,0),.135,.036,None,Rx(H))]); cr('fo'+n,[((k*.1,-.08,.02),(k*.2,.2*z,.02),.07*z),((k*.12,-.12,.05),(k*.29,.04*z,.09),.055),((k*.08,-.08,-.05),(k*.12,.1,-.1),.05)]); puno(M,n,k,B,1.3)
        M.add('th'+n,B,[Cap((0,.02,0),(0,-.24*M.ls,0),.085,.075),Ell((0,-.0,0),(.1,.09,.1))],.02); b('sn'+n,(0,.0,.0),(.13,.09,.12),.04); b('sn'+n,(0,-.17,0),(.12,.11,.11),.04); M.add('sn'+n,'cris3',Dia((0,.0,.14),(.07,.095,.05))); M.add('sn'+n,'orov',Tor((0,-.26,0),.125,.03,None,Rx(H))); b('sn'+n,(0,-.325,.07),(.15,.06,.2),.04); [b('sn'+n,((i-1)*.095,-.34,.27),(.042,.045,.045),.02) for i in range(3)]
    M.add('head',B,[Box((0,.14,0),(.175,.125,.16),.05),Box((0,.0,.03),(.115,.07,.12),.03)],.02); [M.add('head','tinta',Box((k*.075,.12,.155),(.052,.044,.03),.012)) for k in (-1,1)]; [M.add('head','rojb',Box((k*.075,.12,.18),(.032,.028,.014),.006),0,e=.6) for k in (-1,1)]; M.add('head','tinta',[Dia((0,.05,.165),(.024,.034,.02))]+[Cap((x,-.005,.152),(x,-.06,.152),.008,.008) for x in (-.07,-.025,.025,.07)]); corona(M,'head',.27,.18,'amat',h=.17,n=8,mt='orov')
    c=capa2(M,s,'sang2',.38,.74,1.16,0,'orov',p=(0,.64,-.2),q=.07,seed=2); [M.add(c,'orov',Dia((x,-.9,.22*x*x+.03),(.05,.07,.02))) for x in (-.55,-.3,.3,.55)]
    c=arma(M,s,(.7,-.7,.28)); M.add(c,'cuer2',Cap((0,-.16,0),(0,.05,0),.036,.036)); M.add(c,'orov',[Cap((-.17,.09,0),(.17,.09,0),.045,.035),Ell((0,-.19,0),(.05,.05,.05))]); M.add(c,'cris3',Cry((0,.08,0),(0,1.08,0),.15,m=.72,flat=.5)); [M.add(c,'cris3',Cry((q*.06,.12,0),(q*.17,.42,0),.055)) for q in (-1,1)]
@modelo('eclipsor',sc=1.03)
def f(M,s):
    mat('acer3','14161c 2a2e38 484e5a 6c7482 949ca8 c4ccd4 f4f8fa','metal'); mat('oliv2','161a0a 2c340f 4c5a18 748628 a2b440 d2dc7c','cloth'); mat('ngr','0a080a 161214 262022 3a3230 584c46 887868','metal')
    heroe(M,s,hs=1.24,sx=.42,sp=.46,hy=.8); torso(M,'ngr',1.,.95); M.add('torso','solm',luna((0,.4,.25),.1,.03,.8),.01,e=.55); M.light('torso',(0,.4,.4),.4,.25*(1+s.gl),AMB); cinto(M,'cuer2','orov',.23,.06); M.add('root','ngr',Ell((0,.02,0),(.24,.15,.18))); faldas(M,s,'ngr','oliv2',.36,(-.85,.85,-1.8,1.8,-2.7,2.7),.2,0,.13); tabardo(M,s,'cuer2','orov',.42,.1,.0)
    for n,k in (('L',-1),('R',1)): brazo(M,n,'ngr',.095); guante(M,n,'cuer2','orov',.112,.27); puno(M,n,k,'cuer2',1.12); pierna(M,n,k,'negro','cuer2','orov',1.05,'cuer2')
    hombro(M,'L',-1,'ngr','orov',.17,2); M.add('shR','ngr',Ell((.05,.02,.0),(.28,.2,.26))); M.add('shR','orov',[Tor((.07,-.06,0),.265,.032,None,Rx(H)@Ry(.35))]); M.add('shR','solm',luna((.12,.04,.22),.075,.026,.8,.02),.01,e=.55); M.add('torso','orov',Ell((.2,.58,.22),(.05,.05,.035))); bufanda(M,'oliv2',.22,.65)
    c=M.bone('mc','shR',(.12,-.04,.0),Rx(.05*s.sn(0)-.15*s.wk)@Rz(.1)); bc=lambda x:(x,0); M.add(c,'oliv2',[Poly([(-.2,.02),(-.24,-.5),(-.2,-.78),(-.1,-.64),(-.02,-.86),(.08,-.7),(.17,-.9),(.24,-.72),(.33,-.82),(.26,-.4),(.18,.02)],.02,(0,0,.17),None,None,-1.1,0,.01)]+[Cap((x*.8,.0,.19-1.1*x*x),(x*1.2,-.68,.19-1.4*x*x),.028,.04) for x in (-.16,-.05,.06,.17)],.04,.01,7); [M.add(c,'orov',Dia((x,y,.21-1.1*x*x),(.022,.03,.015))) for x,y in ((-.1,-.52),(.08,-.58),(.2,-.6))]
    capa2(M,s,'oliv2',.32,.56,1.04,.1,None,seed=9); M.add('head','acer3',[Ell((0,.17,0),(.2,.19,.195)),Box((0,.03,.03),(.165,.13,.155),.05)],.03); M.add('head','tinta',[Box((0,.115,.18),(.14,.036,.03),.008),Box((0,.0,.18),(.026,.1,.03),.006)]); ojosg(M,'head',.115,.072,.21,'solm',(.042,.022,.018),.2,False); M.add('head','ngr',[Tor((0,.17,0),.203,.024,None,Rx(H)),Cap((0,.37,-.03),(0,.17,.21),.028,.024)]); cuernos(M,'head','cuerh',.18,.2,0,.17,.08)
    c=arma(M,s,(.74,-.66,.3)); M.add(c,'cuer2',Cap((0,-.22,0),(0,.62,0),.036,.04)); M.add(c,'orov',[Tor((0,.58,0),.065,.036,None,Rx(H)),Tor((0,.2,0),.045,.022,None,Rx(H))]); M.add(c,'ngr',Ell((0,.8,0),(.21,.21,.21))); [M.add(c,'solm',luna((0,.8,0),.145,.09,.9,z),.02,e=.5) for z in (-.12,.12)]; M.light(c,(0,.8,.1),.5,.3+.4*s.gl,AMB)
