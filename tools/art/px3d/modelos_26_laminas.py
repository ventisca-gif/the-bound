# Los 21 de lámina que Sergio pidió rehacer enteros (25 dic 2026). Mismo diseño y colores que su lámina, esculpidos,
# con las cuatro vistas de verdad, caminata y un ataque propio cada uno. Solo salen al juego con su visto bueno.
from comun import *
from modelos_02_golems import dedos
from modelos_15_cuevas import llamas
from modelos_04_bestias import morro
from modelos_03_bichos import arana,ojitos
from comun import cuad,pata
H=np.pi/2
def tam(fw,fh,a,b): k=min((fw*1.75-6)/a,(fh-6)/b); k*=1.7 if k<.3 else 1.2 if k<.45 else 1.1 if k<.5 else 1; return (round(2*a*k),round(2*b*k))   # lo que ocupa hoy su lámina en el juego, a 2x
# gestos: (giro carga, golpe) (flexión c,g) avance | brazo bueno: adelante c,g · abierto c,g · codo c,g | el otro: lo mismo
GES=dict(tajo=(.5,-.6,-.2,.42,.16, 2.7,.75,.3,-.25,.9,.1, -.4,-.5,.2,.5,.5,.4), barrido=(.95,-1.,-.05,.24,.1, 1.25,1.4,1.2,-.5,.3,.1, .5,-.5,.3,.5,.8,.5),
 zarpas=(0,0,-.26,.42,.2, 2.2,1.15,.75,-.42,.8,.25, 2.2,1.15,.75,-.42,.8,.25), puno=(.75,-.8,-.05,.2,.16, -.7,1.6,.15,-.28,1.6,.1, 1.0,-.35,.1,.25,1.2,1.), suelo=(0,0,-.3,.6,.1, 2.9,.85,-.1,-.2,.6,.05, 2.9,.85,-.1,-.2,.6,.05),
 alza=(0,0,-.16,.12,.05, .5,1.35,1.25,.55,.5,.1, .5,1.35,1.25,.55,.5,.1), pecho=(0,0,.3,-.35,.0, .2,.1,.3,1.35,1.5,.5, .2,.1,.3,1.35,1.5,.5), estoc=(.7,-.75,-.02,.26,.3, -.5,1.55,.3,-.2,1.5,.05, .8,-.7,.2,.4,1.,.4))
KN=(('L',-1),('R',1))
def cuer(M,s,w=1.,hip=.56,sx=.5,sy=.68,hy=.84,hz=.06,hs=1.1,arm=.9,fs=1.12,sp=.32,lx=.2,ls=1.08,kw=-1,at='tajo',inc=.05,paso=.5,vuela=0,cod=.25,z=1.):
    q,g=s.wind,s.hit; G=GES[at]; hu=s.hurt; M.sp_=sp
    y=hip+(vuela*(.05*s.sn(0)+.1*q-.08*g)); M.bone('root','w',(0,y,(.1+G[4])*g*z-.09*q-.08*hu),Ry(-.1*s.st)@Rx(vuela*(.12*s.wk+.15*g))); M.bone('torso','root',(0,.04,0),Ry(.15*s.st+(G[0]*q+G[1]*g)*-kw*-1)@Rx(inc+.02*s.br+.05*s.wk+G[2]*q+G[3]*g-.25*hu)@Rz(.04*s.ct))
    M.bone('head','torso',(0,hy,hz),Rx(-.02+.03*s.br-.6*G[3]*g-.6*G[2]*q-.15*hu)@Ry(-.1*s.st-.7*(G[0]*q+G[1]*g)*-kw*-1)*hs)
    for n,k in KN:
        o=5 if k==kw else 11; a=G[o]*q+G[o+1]*g-.42*k*s.st*(1-vuela)-.25*hu+.04*s.br; b=sp+G[o+2]*q+G[o+3]*g+.03*s.br+.25*hu+vuela*.06*s.sn(k); e=cod+G[o+4]*q+G[o+5]*g*.8+.1*s.wk
        M.bone('sh'+n,'torso',(k*sx*w,sy,0),Rx(-a*.35)@Rz(k*.1+k*.25*max(0,b-sp))); M.bone('up'+n,'torso',(k*(sx*w+.05),sy-.03,0),Rx(-a)@Rz(k*b)); M.bone('fo'+n,'up'+n,(0,-.36*arm,0),Rx(-e)@Rz(-k*sp*.6)*fs); M.bone('ha'+n,'fo'+n,(0,-.42*arm,0),Rx(-.08))
        l=paso*k*s.st*(1-vuela)+(.38*g*(k==-kw)-.28*g*(k==kw))*(1-vuela)*(at not in('pecho','alza')); kn=.75*max(0,k*s.ct)*s.wk*(1-vuela)+.22*g*(k==-kw)*(1-vuela)
        M.bone('th'+n,'root',(k*lx*w,-.03,0),Rx(-l)@Rz(k*.08)*ls); M.bone('sn'+n,'th'+n,(0,-.27,.01),Rx(l*.45+kn)@Rz(-k*.08))
    if not vuela: M.ground([('sn'+n,(0,-.36,zz)) for n in 'LR' for zz in (-.1,.18)])
def absd(M,b,p,d,up=(0,0,1)): R=M.B[b][0]; R=R/ln(R[:,0]); return M.bone(f'ab{len(M.B)}',b,p,R.T@look(d,up))   # hueso con dirección absoluta (+y = d)
def mz(a,b,t): return tuple(V(*a)*(1-t)+V(*b)*t)
def jir(M,s,par,mt,p,A,L,w,r=(.24,.18),inc=.15,ond=.07,wk=.25,hit=.25,sd=1,bajo=None,yb=.72,bend=-.6,th=.018,rot=1.,mt2=None,bw=1.25,ex=0,dx=9):   # tela rota: tiras en los ángulos A (0 delante, pi detrás) que ondean
    g=np.random.RandomState(sd)
    for j,a in enumerate(A):
        l=L*(1+rot*g.uniform(-.16,.2)); at=max(0,-np.cos(a)); c=M.bone(f'jr{len(M.B)}',par,(p[0]+np.sin(a)*r[0],p[1],p[2]+np.cos(a)*r[1]),Ry(a)@Rx(-inc-ex*g.rand()-ond*s.sn(j*1.7+sd)-(wk*s.wk+hit*s.hit)*(.25+at))@Rz(.05*s.sn(j*2.3)))
        W=w*bw; q=g.uniform(-.06,.06,4); P=[(-w*.8,.04),(w*.8,.04),(W,-l*.62),(W*(.78+q[0]*3),-l*(.97+q[1])),(W*.32,-l*(.8+q[2])),(W*.02,-l*(1.08+q[3])),(-W*.36,-l*(.79+q[0])),(-W*.8,-l*(.98+q[2])),(-W,-l*.6)]
        o={} if bajo is None else dict(front=(bajo,lambda v,l=l:v[:,1]+.1*np.sin(v[:,0]*38+l*9)*l+.2*l*(noise(v*9,3)-.5)<-l*yb)); M.add(c,mt if mt2 is None or j%2 else mt2,Poly(P,th,rnd=.006,bend=bend),0,.008,dx,**o)
def garfio(M,b,mt,k,p,L=.3,r=.045,n=3,ab=.1,cu=.5,q=0,mano=None):   # mano de garras largas y curvas
    if mano: M.add(b,mano,[Ell(p,(ab*1.25,ab*1.1,ab*.95))]+[Cap(p,(p[0]+u*ab,p[1]-ab*1.3,p[2]+.02),r*1.25,r*1.05) for u in np.linspace(-1,1,n)],.02)
    for u in list(np.linspace(-1,1,n)):
        P=lambda t,u=u:(p[0]+u*ab*(1+.55*t),p[1]-ab*1.1-L*np.sin(t*1.5)*(1-.25*q),p[2]+.02+cu*L*(np.sin(t*2.6)*.55+q*t)); M.add(b,mt,chain(P,5,r,.006),0)
    P=lambda t:(p[0]-k*(ab*1.15+.32*L*np.sin(t*2.4)),p[1]-.02-L*.75*t,p[2]+.05+cu*L*.4*t); M.add(b,mt,chain(P,4,r,.006),0)
def cuernoS(M,b,mt,k,p,f,r=.07,n=9,**o): P=lambda t:tuple((V(*p)+V(*f(t)))*V(k,1,1)); M.add(b,mt,chain(P,n,0,0,rf=lambda t:r*(1-t)**.75+.006),.0,.004,16,**o); return P
# ---------- Volcanus, Titán de Fuego ----------
mat('vor','17131a 2a242c 453d45 665c62 8d8284 b8aca8 e4d8d0','stone'); mat('vog','4a1c08 8a4010 c87418 f0a830 ffd668 fff2b4','metal'); mat('vof','a81c04 e44808 ff8014 ffb82c ffe46c fffbd0','glow'); mat('voc','200206 42060a 6c0e10 981a14 c0301c e45c2c','cloth'); mat('voh','2a1a18 5a3420 a0642c d89c44 f8d084 fff0c0','horn'); mat('vob','2c0408 7c1410 c02c14 e85c20 ff9c38','skin')
FUE=(255,140,40)
@modelo('volcanus',size=tam(88,88,112,83))
def f(M,s):
    w,h=s.wind,s.hit; cuer(M,s,1.12,.5,.5,.64,.76,.12,1.14,.84,1.2,.44,.25,1.02,-1,'barrido'); cr=dict(crack=('vof',3.6,.03,.4))
    M.add('torso','vor',[Ell((-.17,.52,.03),(.29,.25,.27)),Ell((.17,.52,.03),(.29,.25,.27)),Ell((0,.24,0),(.27,.22,.22))],.05,.012,9,**cr); M.add('root','vor',Ell((0,0,0),(.27,.17,.22)),0,.01,9)
    M.add('torso','vog',[Cap((k*.34,.72,.2),(0,.43,.32),.03,.034) for k in(-1,1)]+[Cap((0,.43,.32),(0,.2,.26),.032,.028)]+[Cap((k*.1,.3,.25),(k*.27,.24,.17),.02,.016) for k in(-1,1)]+[Cap((k*.12,.6,.31),(k*.36,.5,.24),.016,.014) for k in(-1,1)],.01); M.add('torso','vog',Dia((0,.1,.27),(.09,.1,.05))); M.add('torso','vof',Ell((0,.1,.31),(.04,.045,.03)),0,e=.7); M.add('root','vog',Tor((0,.06,0),.265,.035,None,Rx(H)))
    # tabardo y faldones
    c=M.bone('tb','root',(0,.03,.24),Rx(-.1-.35*abs(s.st)-.2*h)); M.add(c,'vog',Poly([(-.105,.03),(.105,.03),(.115,-.42),(0,-.52),(-.115,-.42)],.016,rnd=.006)); M.add(c,'voc',Poly([(-.075,.02),(.075,.02),(.083,-.4),(0,-.475),(-.083,-.4)],.026,rnd=.004)); M.add(c,'vog',[Cap((0,-.1,.03),(0,-.36,.03),.011,.011),Cap((-.035,-.22,.03),(.035,-.22,.03),.01,.01)])
    for k in(-1,1): c=M.bone(f'fa{k}','root',(k*.2,.03,.13),Ry(k*.75)@Rx(-.16-.2*s.wk*abs(s.st))); M.add(c,'vor',Poly([(-.12,.03),(.12,.03),(.14,-.24),(0,-.33),(-.13,-.24)],.03,rnd=.01)); M.add(c,'vog',[Cap((-.13,-.24,.015),(0,-.33,.015),.022,.022),Cap((0,-.33,.015),(.14,-.24,.015),.022,.022)])
    # capa ardiendo
    jir(M,s,'torso','voc',(0,.66,-.12),np.pi+np.linspace(-1.5,1.5,8),1.06,.12,(.4,.14),.44,.06,.2,.35,3,'vof',.9,-.3,.02,.9,bw=2.1); jir(M,s,'torso','voc',(0,.7,-.08),np.pi+np.linspace(-1.5,1.5,7),.6,.12,(.42,.15),.62,.05,.16,.3,9,'vof',.93,-.3,bw=1.7)
    # cabeza: yelmo con morro, cuernos y melena de fuego
    M.add('head','vor',[Ell((0,.12,.0),(.165,.18,.17)),Ell((0,.03,.1),(.1,.1,.1))],.05,.01,10); M.add('head','vog',[Cap((0,.27,.12),(0,.13,.19),.03,.024),Cap((-.14,.19,.13),(0,.13,.19),.024,.022),Cap((.14,.19,.13),(0,.13,.19),.024,.022),Cap((-.09,.02,.17),(0,-.05,.2),.018,.018),Cap((.09,.02,.17),(0,-.05,.2),.018,.018),Dia((0,.3,.13),(.04,.09,.03))]); M.add('head','tinta',[Ell((k*.07,.11,.155),(.045,.026,.03),None,Rz(k*.3)) for k in(-1,1)]); M.add('head','vof',[Ell((k*.07,.11,.178),(.033,.015,.02),None,Rz(k*.3)) for k in(-1,1)],0,e=.9)
    for k in(-1,1): cuernoS(M,'head','voh',k,(.13,.18,.0),lambda t:(.3*np.sin(t*2.0),.02+.34*t**1.6-.05*np.sin(t*3),.04*t),.075); M.add('head','vog',[Tor((k*.2,.2,.0),.07,.02,None,Rz(k*.4)@Ry(H))])
    g=np.random.RandomState(2)
    for j in range(26):
        u=j/25; a=np.pi+(g.uniform(-1.9,1.9)); y=.32-.3*u+.03*g.rand(); d=V(np.sin(a)*(.17+.1*u),.16-.3*u+.04*s.sn(j*1.9),np.cos(a)*(.2+.16*u)-.06*s.wk); p=V(np.sin(a)*.12,y,np.cos(a)*.13-.02); M.add('head','vof',Cap(tuple(p),tuple(p+d*(1.35+.12*s.sn(j,1))),.1,.008),0,e=.24+.42*g.rand())
    llamas(M,s,'head','vof',[((x,.26,-.02),(x*1.5,.44-.6*abs(x),-.07)) for x in(-.1,-.05,0,.05,.1)],.055,.62); M.light('head',(0,.25,-.3),.55,.5*(1+s.gl),FUE)
    for n,k in KN:
        M.add('sh'+n,'vor',[Ell((k*.05,.04,0),(.2,.16,.21))],0,.012,9,**cr); M.add('sh'+n,'vog',[Tor((k*.07,-.03,0),.185,.026,None,Rx(H)@Ry(k*.35)),Cap((k*.1,.17,.0),(k*.27,.3,-.02),.05,.008),Cap((k*.17,.1,.1),(k*.32,.16,.14),.04,.007),Cap((k*.17,.1,-.1),(k*.32,.16,-.14),.04,.007)])
        M.add('up'+n,'vor',Cap((0,-.04,0),(0,-.3,0),.1,.09),0,.01,9); M.add('fo'+n,'vor',Cone((0,-.33,0),(0,.02,0),.125,.09),0,.01,9,**cr); M.add('fo'+n,'vog',[Tor((0,-.31,0),.122,.022,None,Rx(H)),Tor((0,-.02,0),.095,.02,None,Rx(H)),Cap((k*.1,-.05,0),(k*.21,.05,-.02),.04,.006)]); M.add('ha'+n,'vor',Ell((0,-.05,.01),(.1,.1,.1))); dedos(M,'ha'+n,'vor',k,.85)
        M.add('th'+n,'vor',Ell((0,-.12,0),(.135,.19,.14)),0,.01,9); M.add('sn'+n,'vor',[Cap((0,-.02,0),(0,-.24,0),.115,.1),Ell((0,-.3,.07),(.12,.07,.19))],.03,.01,9,**cr); M.add('sn'+n,'vog',[Dia((0,.02,.11),(.08,.1,.05)),Tor((0,-.24,0),.112,.022,None,Rx(H)),Cap((-.08,-.31,.2),(.08,-.31,.2),.03,.03)]); llamas(M,s,'sn'+n,'vof',[((k*.09,-.32,z),(k*.17,-.16+.03*(z>0),z-.05)) for z in(-.06,.05,.13)],.035,.5)
    # hacha de media luna al rojo
    d=mz((-.78,.05,.62),(-.55,.75,-.2),min(1,w)) if w>h else mz((-.78,.05,.62),(-.1,-.1,1),h); c=absd(M,'haL',(0,-.07,.03),d,(0,1,0))   # +y del hueso = hacia fuera, z = arriba
    M.add(c,'vog',[Cap((0,-.2,0),(0,.34,0),.035,.04),Ell((0,-.22,0),(.05,.05,.05)),Cap((0,.22,-.14),(0,.34,0),.03,.04),Cap((0,.22,.14),(0,.34,0),.03,.04)]); arc=lambda R,cy,a0,a1,n:[(R*np.sin(a),cy+R*np.cos(a)) for a in np.linspace(a0,a1,n)]
    pl=M.bone('hoja',c,(0,.12,0),Ry(H)); M.add(pl,'vor',Poly(arc(.44,.02,-1.35,1.35,9)+arc(.36,-.12,1.25,-1.25,7),.03,rnd=.006,bev=.08),0,.006,10); M.add(pl,'vog',Poly(arc(.46,.03,-1.5,1.5,11)+arc(.42,-.0,1.5,-1.5,9),.034,rnd=.004)); M.add(pl,'vof',Poly(arc(.58,.03,-1.72,1.72,15)+arc(.47,.02,1.55,-1.55,13),.022,rnd=.004,bev=.05),0,e=.78); M.light(pl,(0,.5,0),.6,.6*(1+s.gl),FUE)
    M.add(pl,'vog',[Cap((x,.12,0),(x*2.1,.4,0),.022,.016) for x in(-.13,0,.13)])
# ---------- Devorador Carmesí ----------
mat('dvc','1c0410 3a0a20 5e1230 861f44 ac3a5c cc607c f0a0a4','chitin'); mat('dvo','14040c 280818 401024 5c1c34 7c344a','chitin'); mat('dvd','6a5030 a88c58 dcc88c f8ecc0 fffce8','horn'); mat('dvb','10020a 280612 4c0c20 7c182c','wet'); mat('dvr','a80814 e82028 ff6050 ffb8a0 fff0e4','glow'); mat('dvp','4a2424 80503f b88870 e0bca0 f8e4cc','horn')
@modelo('devorador_carmesi',size=tam(149,139,112,81))
def f(M,s):
    w,h=min(1,s.wind),s.hit; cuer(M,s,1.,.46,.62,.5,.6,.0,1.,.7,1.3,.5,.26,1.05,-1,'zarpas',.05,.45); T='torso'
    M.add(T,'dvc',[Ell((0,.55,-.08),(.56,.6,.5)),Ell((0,.86,-.02),(.4,.24,.36)),Ell((0,.1,.0),(.46,.3,.4))],.14,.014,7); M.add('root','dvo',Ell((0,-.02,0),(.34,.18,.28)),0,.012,8)
    # boca enorme mirando al frente
    op=1+.13*w+.1*h; b=M.bone('bo',T,(0,.76,.3),Rx(-.3+.1*h-.14*w)*(op*1.1)); M.add(b,'dvc',[Tor((0,0,.02),.42,.1),Tor((0,0,.1),.415,.065)],.05,.01,9); M.add(b,'dvb',Ell((0,0,.06),(.4,.4,.09)),0,.02,8); M.add(b,'dvr',Ell((0,-.2,.08),(.17,.12,.09)),0,e=.1)
    M.add(b,'dvb',[Tor((0,0,.09),r,.03) for r in(.3,.2)],0); [M.add(M.bone(f'lb{j}',b,(np.sin(a)*.46,np.cos(a)*.46,.05),Rz(-a)@Rx(-.5)),'dvc',Poly([(-.15,-.05),(.15,-.05),(.12,.08),(0,.15),(-.12,.08)],.03,rnd=.012,bev=.05),0,.01,10) for j,a in enumerate(np.arange(11)*TAU/11)]
    for j in range(20): a=j*TAU/20+.08; q=1+.25*(j%2)+.2*abs(np.cos(a)); M.add(b,'dvd',Cap((np.sin(a)*.4,np.cos(a)*.4,.14),(np.sin(a)*(.4-.15*q),np.cos(a)*(.4-.15*q),.18+.02*(j%2)),.044,.006),0)
    M.add(b,'dvd',[Cap((np.sin(a)*.31,np.cos(a)*.31,.1),(np.sin(a)*.21,np.cos(a)*.21,.13),.028,.005) for a in np.arange(14)*TAU/14],0); M.add(b,'dvp',[Ell((np.sin(a)*.45,np.cos(a)*.45,.08),(.018,.018,.014)) for a in np.arange(12)*TAU/12+.2])
    # caparazón: tejas en filas con quilla clara
    for r,(y,z,R,L,n,an) in enumerate(((.98,-.12,.26,.44,3,1.25),(.8,-.14,.48,.42,5,1.6),(.54,-.14,.57,.42,5,1.6),(.28,-.14,.55,.42,5,1.55),(.04,-.1,.46,.36,3,1.1))):
        for j,a in enumerate(np.linspace(-an,an,n)+np.pi): W=R*an/n*1.45; c=M.bone(f'ca{r}{j}',T,(np.sin(a)*R*.95,y+.12,z+np.cos(a)*R*.82),Ry(a)@Rx(-(.95,.5,.34,.3,.3)[r]-.04*s.sn(r)-.12*w)); M.add(c,'dvc',Poly([(-W*.9,.06),(W*.9,.06),(W,-L*.62),(W*.45,-L*.9),(0,-L*1.12),(-W*.45,-L*.9),(-W,-L*.62)],.03,rnd=.012,bend=-.7,bev=.06),0,.012,9); j==n//2 and M.add(c,'dvp',Cap((0,.05,.03),(0,-L*1.05,.05),.03,.014))
    # orbe del vientre
    M.add(T,'dvo',Tor((0,-.02,.42),.18,.055,None,Rx(-.1))); M.add(T,'dvr',Ell((0,-.02,.48),(.175,.18,.14)),0,e=.4+.15*h); M.add(T,'dvc',[Cap((np.sin(a)*.18,-.02+np.cos(a)*.18,.42),(np.sin(a)*.32,-.02+np.cos(a)*.32,.36),.05,.01) for a in(2.4,-2.4,np.pi)]); M.light(T,(0,.06,.8),.55,.6*(1+s.gl),ROJ)
    for n,k in KN:
        M.add('sh'+n,'dvc',[Poly([(-.2,-.05),(-.1,.16),(.12,.14),(.27,.0),(.12,-.14),(-.08,-.17)] if k>0 else [(.2,-.05),(.1,.16),(-.12,.14),(-.27,.0),(-.12,-.14),(.08,-.17)],.05,(k*.02,.06-.12*i,.12-.1*i),Ry(k*.5)@Rz(-k*.25*i),rnd=.03,bev=.08) for i in range(2)],0,.01,9); M.add('sh'+n,'dvc',Ell((0,0,-.02),(.21,.19,.22)),0,.012,9)
        M.add('up'+n,'dvo',Cap((0,-.02,0),(0,-.3,0),.13,.115),0,.012,9); M.add('up'+n,'dvp',Ell((k*.07,-.3,.05),(.07,.06,.07))); M.add('fo'+n,'dvc',[Cone((0,-.3,0),(0,.04,0),.17,.115),Ell((k*.07,-.12,0),(.1,.19,.13))],.03,.012,9); M.add('fo'+n,'vog',Tor((0,-.29,0),.16,.022,None,Rx(H)))
        M.add('ha'+n,'dvo',Ell((0,.02,0),(.14,.1,.14))); garfio(M,'ha'+n,'dvp',k,(0,-.01,.02),.2,.056,3,.11,1.1,.4*h,'dvo')
        M.add('th'+n,'dvo',Ell((k*.02,-.1,0),(.16,.17,.17)),0,.01,9); M.add('th'+n,'dvp',Ell((k*.03,-.14,.12),(.07,.07,.06))); M.add('sn'+n,'dvc',[Cap((0,-.02,0),(0,-.24,0),.13,.125),Ell((0,-.3,.05),(.16,.075,.18))],.04,.01,9); M.add('sn'+n,'dvp',[Cap((x,-.32,.19),(x*1.15,-.345,.29),.04,.012) for x in(-.09,0,.09)])
# ---------- Señor de las Tormentas ----------
mat('stz','0a0a28 181a4c 2a3080 4450b0 6476d8 98a8f0','cloth'); mat('stn','06060e 0e0e1c 1a1a30 2c2c4a','cloth'); mat('sts','1e1826 463c50 7a6e80 b0a6b0 dcd4d8 fffaf8','metal'); mat('stl','1428d8 3c60ff 88a8ff dce8ff ffffff','glow')
AZ2=(80,110,255)
def rayo(M,b,mt,P,r=.022,e=.45): M.add(b,mt,[Cap(p,q,r,r*.85) for p,q in zip(P,P[1:])],0,e=e)
@modelo('senor_tormentas',size=tam(70,104,112,98))
def f(M,s):
    w,h=min(1,s.wind),s.hit; cuer(M,s,1.,.82,.36,.56,.68,.05,1.12,.84,1.08,.55,.14,1.,-1,'alza',.04,.5,1,.45); T='torso'
    M.add(T,'stz',[Ell((0,.42,.0),(.29,.24,.2)),Ell((0,.14,0),(.17,.22,.14))],.08,.008,10); M.add(T,'sts',[Cap((0,.52,.19),(0,.18,.17),.016,.016),Cap((-.09,.37,.19),(.09,.37,.19),.015,.015),Cap((-.24,.58,.12),(0,.46,.2),.02,.018),Cap((.24,.58,.12),(0,.46,.2),.02,.018),Dia((0,.12,.16),(.06,.07,.03))]); M.add(T,'sts',Tor((0,.05,0),.165,.024,None,Rx(H)))
    # faldones con ribete y punta larga
    def pano(a,L,W,r=.15,inc=.1,mt='stz'):
        c=M.bone(f'pn{len(M.B)}','root',(np.sin(a)*r,.06,np.cos(a)*r*.8),Ry(a)@Rx(-inc-.06*s.sn(a)-.3*s.wk*max(0,-np.cos(a))-.12*h)); P=[(-W*.7,.03),(W*.7,.03),(W,-L*.7),(0,-L),(-W,-L*.7)]; M.add(c,'sts',Poly(P,.014,rnd=.01)); M.add(c,mt,Poly([(x*.72,(y+L*.42)*.86-L*.4) for x,y in P],.024,rnd=.004),0,.006,9); return c
    pano(0,.86,.11,.17,.02); [pano(k*.95,.5,.12,.17,.2) for k in(-1,1)]; [pano(k*1.9,.52,.12,.17,.24) for k in(-1,1)]; c=pano(np.pi,.95,.12,.16,.12); M.add('root','stn',Cone((0,-.42,0),(0,.05,0),.13,.15))
    # capa rota
    jir(M,s,T,'stz',(0,.56,-.1),np.pi+np.linspace(-1.3,1.3,7),1.,.1,(.28,.1),.5,.1,.42,.35,5,None,.7,-.3,.016,1.1,'stz',1.5); jir(M,s,T,'stn',(0,.5,-.06),np.pi+np.linspace(-.9,.9,4),.7,.12,(.2,.08),.14,.05,.3,.3,8)
    # yelmo-corona con un solo ojo
    M.add('head','stn',Ell((0,.1,.02),(.14,.19,.13)),0); M.add('head','stz',[Ell((0,.13,-.05),(.175,.21,.16)),Cap((0,.26,-.06),(0,.37,-.12),.1,.02)],.05,.006,10); M.add('head','sts',[chain(lambda t,k=k:(k*(.02+.165*np.sin(t*2.6)),.34-.44*t,.1+.03*np.sin(t*3)),8,.026,.022) for k in(-1,1)]+[Cap((0,.3,.13),(0,.46,.1),.03,.004)]+[Cap((k*.07,.29,.12),(k*.09,.39,.1),.022,.004) for k in(-1,1)]); M.add('head','sts',[chain(lambda t:(0,.36-.5*t,-.12-.12*np.sin(t*2.6)),8,.02,.016)]+[Cap((k*.02,.2,-.215),(k*.14,.12,-.15),.015,.012) for k in(-1,1)]+[Cap((k*.02,.02,-.21),(k*.13,.1,-.16),.015,.012) for k in(-1,1)],0); M.add('head','stl',Dia((0,.1,.145),(.1,.15,.06)),0,e=.3); M.add('head','stl',Dia((0,.1,.18),(.055,.09,.04)),0,e=.8); M.light('head',(0,.1,.4),.5,.7*(1+s.gl),AZ2)
    for k in(-1,1):
        cuernoS(M,'head','sts',k,(.13,.2,-.02),lambda t:(.19*np.sin(t*2.35)+.02*t,-.03+.42*t**1.25,.02),.062,10); M.add('head','sts',Ell((k*.15,.17,-.0),(.07,.06,.07)))
    for n,k in KN:
        M.add('sh'+n,'stz',[Ell((k*.07,.03,0),(.21,.13,.18))],0,.006,9); M.add('sh'+n,'sts',[Tor((k*.08,-.03,0),.19,.026,None,Rx(H)@Ry(k*.4)),chain(lambda t:(k*(.16+.34*t),.05+.0*t+.16*t*t,.05),6,.04,.006),chain(lambda t:(k*(.12+.26*t),.12+.1*t,-.08),4,.032,.005),Cap((-k*.02,.13,.08),(k*.2,.08,.12),.018,.014)])
        jir(M,s,'up'+n,'stz',(0,-.1,0),(k*1.2,k*1.8,k*2.4),.42,.065,(.08,.08),.8,.14,.1,.1,6+k,None,.7,-.2); M.add('up'+n,'stn',Cap((0,0,0),(0,-.3,0),.075,.06)); M.add('fo'+n,'stz',Cone((0,-.3,0),(0,.05,0),.1,.065),0,.006,9); M.add('fo'+n,'sts',[Tor((0,-.28,0),.095,.018,None,Rx(H)),Cap((k*.07,-.04,-.02),(k*.17,.1,-.08),.035,.005)])
        jir(M,s,'fo'+n,'stz',(0,-.22,0),(k*1.5,k*2.5,k*.9),.46,.06,(.08,.08),.42,.16,.2,.1,11+k,None,.7,-.2); garfio(M,'ha'+n,'sts',k,(0,-.02,.0),.22,.034,3,.07,.5,.6*w,'sts')
        q=max(w*.7,h)
        if q>.5:   # rayos que salen de las manos
            g=np.random.RandomState(s.i*7+k+3); p=V(0,-.2,.05); P=[tuple(p)]
            for j in range(5): p=p+V(g.uniform(-.13,.13)+k*.02,-.17*q,g.uniform(-.06,.1)); P.append(tuple(p)); j in(1,3) and rayo(M,'ha'+n,'stl',[tuple(p),tuple(p+V(k*g.uniform(.05,.16),-.09,.03)),tuple(p+V(k*g.uniform(.1,.22),-.2,.0))],.014)
            rayo(M,'ha'+n,'stl',P,.024); M.light('ha'+n,(0,-.3,.1),.6,.9*q,AZ2)
# ---------- Tonatiuh, el Rey Sol de Ixtal ----------
mat('rso','2c1604 583008 8c5a0e bc8418 e0b030 f8dc68 fff8c0','metal'); mat('rsv','061a14 0c3424 165236 287450 54a074 98d4a4','metal'); mat('rsk','14100c 2a2018 443424 644c34','stone'); mat('rsr','b01808 ec3c14 ff7c30 ffc870 fff4d0','glow')
def panel(M,b,c,r,R=I3,rn=.02,a='rso',v='rsv',m=.72,z=1): M.add(b,a,Box(c,r,rn,None,R)); q=V(*c)+R@V(0,0,r[2]*z); M.add(b,v,Box(tuple(q),(r[0]*m,r[1]*m,.018),.006,None,R),0,.004,12)
@modelo('rey_sol_ixtal',size=tam(104,116,112,101))
def f(M,s):
    w,h=min(1,s.wind),s.hit; cuer(M,s,1.16,.48,.54,.66,.76,.14,1.16,.76,1.4,.4,.27,1.,1,'puno'); T='torso'
    M.add(T,'rsk',[Ell((0,.5,0),(.44,.32,.3)),Ell((0,.2,0),(.3,.22,.24))],.08); M.add(T,'rso',[Ell((k*.23,.58,.08),(.25,.2,.24)) for k in(-1,1)],.03,.006,10); M.add(T,'rsv',[Ell((k*.25,.54,.2),(.16,.12,.14)) for k in(-1,1)],0,.006,12); panel(M,'root',(0,.0,.0),(.29,.1,.24)); [panel(M,T,(k*.2,.24,.16),(.1,.09,.07),Ry(k*.5)) for k in(-1,1)]
    # sol del pecho
    c=M.bone('sol',T,(0,.46,.36),Rx(-.06)); M.add(c,'rso',[Tor((0,0,0),.155,.035)]+[Cap((np.sin(a)*.14,np.cos(a)*.14,0),(np.sin(a)*(.27+.05*(j%2)),np.cos(a)*(.27+.05*(j%2)),-.03),.04,.005) for j,a in enumerate(np.arange(12)*TAU/12)]); M.add(c,'rsr',Ell((0,0,.02),(.14,.14,.1)),0,e=.28+.2*w); M.light(c,(0,0,.3),.6,.7*(1+s.gl),(255,90,30))
    # tabardo delantero y estandarte de la espalda
    for a,L,W,y,z in((0,.52,.12,.02,.25),(np.pi,.86,.15,.5,.33)): c=M.bone(f'te{a}','root' if a==0 else T,(0,y if a==0 else .28,z*(1 if a==0 else -1)),Ry(a)@Rx(-.05-.25*s.wk*abs(s.st)-.12*h)); M.add(c,'rso',Poly([(-W,.04),(W,.04),(W,-L),(0,-L-.05),(-W,-L)],.02,rnd=.008)); M.add(c,'rsv',Poly([(-W*.68,.02),(W*.68,.02),(W*.68,-L*.93),(0,-L*.97),(-W*.68,-L*.93)],.032,rnd=.004),0,.004,12); M.add(c,'rso',[Dia((0,-L*t,.038),(W*.3,W*.36,.02)) for t in(.2,.5,.8)]+[Cap((0,-L*.1,.036),(0,-L*.88,.036),.008,.008)])
    M.add(T,'rso',[Ell((k*.24,.5,-.14),(.25,.26,.2)) for k in(-1,1)],.03,.006,10); M.add(T,'rso',Box((0,.5,-.34),(.27,.17,.06),.02)); M.add(T,'rsv',[Box((k*.12,.5,-.395),(.085,.1,.02),.01) for k in(-1,1)]); M.add(T,'rso',[Dia((0,.5,-.41),(.05,.1,.03)),Tor((0,.5,-.4),.09,.012)])
    # máscara y halo de rayos
    M.add('head','rso',[Box((0,.13,.02),(.15,.16,.15),.05),Box((0,.0,.13),(.1,.05,.06),.02),Cap((0,.17,.17),(0,.08,.21),.028,.036),Box((0,.2,.15),(.14,.022,.05),.01)],.015,.004,12); M.add('head','rsk',[Box((k*.066,.145,.17),(.042,.024,.02),.006,None,Rz(k*.2)) for k in(-1,1)]+[Box((0,.025,.19),(.06,.012,.02),.003)]); M.add('head','rsr',[Ell((k*.066,.142,.188),(.026,.013,.015)) for k in(-1,1)],0,e=.85); M.add('head','rso',[Box((x,.32+.03*(x==0),.12),(.03,.07+.03*(x==0),.03),.01) for x in(-.1,0,.1)]); M.add('head','rsv',[Box((k*.17,.06,.05),(.03,.14,.09),.02) for k in(-1,1)])
    c=M.bone('ha','torso',(0,.8,-.06),Rx(-.06)*1.22); M.add(c,'rso',[Tor((0,.1,0),.36,.075),Tor((0,.1,.03),.29,.03)],0,.004,12); M.add(c,'rso',Ell((0,.1,-.06),(.34,.34,.06)),0,.004,12); M.add(c,'rsk',Ell((0,.1,.0),(.28,.28,.05))); M.add(c,'rsv',[Tor((0,.1,-.11),r,.018) for r in(.12,.24)])
    for j,a in enumerate(np.linspace(-1.75,1.75,13)): q=1.35 if j==6 else 1.12 if j%2==0 else .8; big=j==6; M.add(c,'rso',Box((0,.62,0),(.05,.13,.05),.015) if big else Cap((np.sin(a)*.4,.1+np.cos(a)*.4,0),(np.sin(a)*(.42+.18*q),.1+np.cos(a)*(.42+.18*q),0),.06*q,.008))
    M.add(c,'rsv',[Box((np.sin(a)*.36,.1+np.cos(a)*.36,.065),(.03,.022,.02),.004,None,Rz(-a)) for a in np.linspace(-1.5,1.5,9) if abs(a)>.1]); M.add(c,'rsr',Dia((0,.62,.055),(.022,.06,.02)),0,e=.5)
    for n,k in KN:
        c=M.bone('ho'+n,'sh'+n,(k*.06,.04,0),Rz(-k*.28)); M.add(c,'rso',[Box((0,.03,0),(.23,.09,.23),.05),Box((k*.03,-.09,0),(.22,.06,.22),.04)],0,.006,10); M.add(c,'rsv',[Box((k*.02,.03,.22),(.15,.045,.03),.01),Box((k*.02,.03,-.22),(.15,.045,.03),.01),Box((k*.03,.115,0),(.13,.02,.14),.01)],0,.004,12)
        M.add('up'+n,'rsv',Cap((0,-.05,0),(0,-.32,0),.125,.115),0,.006,9); M.add('up'+n,'rsk',Tor((0,-.2,0),.12,.02,None,Rx(H)))
        M.add('fo'+n,'rso',[Box((0,-.16,0),(.155,.165,.155),.04)],0,.004,10); M.add('fo'+n,'rsv',[Box((0,-.16,.15),(.095,.085,.02),.008),Box((k*.15,-.16,0),(.02,.085,.095),.008),Box((0,-.16,-.15),(.095,.085,.02),.008)]); M.add('fo'+n,'rso',[Tor((0,y,0),.15,.035,None,Rx(H)) for y in(-.02,-.31)])
        M.add('ha'+n,'rso',[Ell((0,-.06,0),(.15,.135,.15))]+[Cap((x,-.05,.12),(x,-.17,.1),.042,.042) for x in(-.1,-.034,.034,.1)]+[Cap((-k*.13,-.02,.08),(-k*.05,-.09,.17),.045,.04)],.0,.004,12)
        M.add('th'+n,'rsk',Ell((0,-.1,0),(.15,.18,.16))); panel(M,'th'+n,(k*.02,-.1,.05),(.13,.12,.12)); M.add('sn'+n,'rsv',Cap((0,-.02,0),(0,-.22,0),.14,.13),0,.005,9); M.add('sn'+n,'rso',[Tor((0,-.02,0),.135,.035,None,Rx(H)),Tor((0,-.22,0),.14,.04,None,Rx(H)),Box((0,-.3,.05),(.16,.07,.19),.04)]+[Ell((x,-.32,.24),(.05,.05,.06)) for x in(-.1,0,.1)],.01)
# ---------- Alfa Nocturno ----------
mat('alf','14041e 280a3c 421260 60208a 8038b0 a860d4 d8a0f4','cloth'); mat('aln','040208 0a0612 140c20 22162e','cloth'); mat('alh','2c2026 584650 94808a d0c0b8 f4ecdc ffffff','horn'); mat('ale','fff4ff ffffff','glow'); mat('alr','4c0810 981828 d83040 f47068','skin'); mat('alb','140e16 2c2230 4a3c4c 6c5a68 948490','cloth')
@modelo('alfa_nocturno',size=tam(70,104,112,88))
def f(M,s):   # la capucha es una boca: media luna de colmillos que se cierra al morder
    w,h=min(1,s.wind),s.hit; cuer(M,s,1.,.42,.5,.4,.52,.1,1.12,.78,1.2,.66,.24,.9,-1,'zarpas',.16,.5); T='torso'
    M.add(T,'aln',[Ell((0,.34,0),(.38,.32,.3)),Ell((0,.05,0),(.3,.22,.24))],.1,.01,8)
    jir(M,s,T,'alf',(0,.44,-.06),np.pi+np.linspace(-1.55,1.55,8),.8,.12,(.4,.24),.42,.07,.25,.3,3,None,.7,-.4,.018,1.,'aln',1.5); jir(M,s,T,'alf',(0,.5,-.02),np.pi+np.linspace(-1.9,1.9,9),.4,.12,(.42,.26),.8,.06,.15,.2,5,None,.7,-.4,bw=1.3)
    jir(M,s,'root','aln',(0,.1,0),np.linspace(0,TAU,10)[:-1],.4,.11,(.24,.2),.12,.05,.2,.2,8); jir(M,s,'root','alf',(0,.12,.05),(0,),.42,.07,(.1,.22),.05,.05,.2,.2,2); M.add(T,'vog',[Ell((0,.17,.3),(.035,.06,.03)),Cap((-.07,.23,.27),(.07,.23,.27),.02,.02)])
    # cara en sombra con ojos blancos, bajo la capucha
    M.add('head','aln',[Ell((0,.12,.08),(.3,.34,.2)),Ell((0,-.1,.06),(.26,.14,.18))],0); M.add('head','ale',[Ell((k*.105,.0,.27),(.06,.066*(1-.6*s.hurt),.03)) for k in(-1,1)],0,e=.97); M.light('head',(0,.05,.45),.3,.3,(230,200,255))
    # capucha-fauces: arco con colmillos que cuelgan; al cargar se abre hacia atrás y al golpear muerde
    b=M.bone('ca','head',(0,.05,-.08),Rx(-.1-.4*w+.42*h)); ar=lambda a:(.43*np.sin(a),.16+.44*np.cos(a),.2+.3*max(0,np.cos(a))**1.3); M.add(b,'alf',chain(lambda t:ar(-2.05+4.1*t),22,0,0,rf=lambda t:.055+.045*np.sin(np.pi*t)),.02,.006,10)
    M.add(b,'alf',[Ell((0,.18,-.08),(.43,.44,.3)),Cap((0,.42,.1),(0,.5,.4),.24,.1),Cap((0,.16,-.2),(0,-.08,-.46),.3,.15)],.14,.01,8,front=('aln',lambda v:(v[:,2]>.06)&(np.hypot(v[:,0]/.38,(v[:,1]-.12)/.4)<1))); M.add(b,'aln',Ell((0,.12,.06),(.37,.4,.2)),0)
    M.add(b,'alr',chain(lambda t:(.375*np.sin(-1.5+3*t),.15+.385*np.cos(-1.5+3*t),.2+.26*max(0,np.cos(-1.5+3*t))**1.3),16,.03,.03),0); M.add(b,'alf',Cap(ar(0),(0,.5,.68),.07,.01),.0,.006,10)
    for q in range(19):
        a=-1.75+3.5*q/18; p=V(*ar(a)); L=(.17+.05*(q%2))*(.65+.45*np.cos(a)); d=V(-.45*np.sin(a),-1,.05); d=d/ln(d); M.add(b,'alh',Cap(tuple(p+d*.03+V(0,0,.02)),tuple(p+d*(.06+L)+V(0,0,.05)),.036,.005),0)
    M.add(b,'alf',[Cap((k*.38,.06,-.12),(k*.62,.16,-.3),.09,.01) for k in(-1,1)],.03); jir(M,s,'head','alf',(0,-.06,-.02),list(np.linspace(.75,TAU-.75,9)),.34,.11,(.34,.26),.6,.05,.12,.2,6,None,.7,-.4,bw=1.2)
    for n,k in KN:
        M.add('sh'+n,'alf',[Ell((0,.02,0),(.19,.15,.2)),Cap((k*.06,.07,-.03),(k*.28,.2,-.1),.07,.01)],.04,.01,9); M.add('up'+n,'alr',Ell((0,-.08,.02),(.1,.12,.1))); M.add('up'+n,'alb',Cap((0,-.1,0),(0,-.32,0),.085,.075)); M.add('fo'+n,'alf',Cone((0,-.3,0),(0,.05,0),.14,.085),0,.01,9); jir(M,s,'fo'+n,'alf',(0,-.2,0),(k*1.2,k*2.2,k*3.),.22,.06,(.1,.1),.5,.1,.1,.1,4+k)
        garfio(M,'ha'+n,'alh',k,(0,-.03,.02),.24,.036,4,.1,.75,.5*h,'aln'); M.add('th'+n,'alb',Cap((0,0,0),(0,-.24,0),.125,.1)); M.add('sn'+n,'alb',[Cap((0,-.02,0),(0,-.24,0),.1,.09),Ell((0,-.3,.07),(.11,.065,.18))],.03); M.add('sn'+n,'vog',Tor((0,-.03,0),.1,.018,None,Rx(H)))
# ---------- Eco del Vencido ----------
mat('ecb','241c24 443842 6c5e66 988a8c c4b6ae e8dccc fffcf0','bone'); mat('ecm','241c28 40343f 64545f 887680 b0a0a8','skin'); mat('ecw','32283a 5a4a60 8c7a90 bca8ba dccbd6 f8f0f4','feather'); mat('ect','1c1620 342a38 54465a 78687c','cloth'); mat('ecs','3c3644 6c6470 a09aa0 d0ccca f4f0ea','metal')
@modelo('eco_vencido',size=tam(101,104,112,101))
def f(M,s):   # dragón de hueso erguido con espadón
    w,h=min(1,s.wind),s.hit; cuer(M,s,.96,.66,.32,.58,.68,.14,1.28,.92,1.2,.46,.19,1.26,-1,'tajo',.2,.5); T='torso'
    M.add(T,'ecm',[Ell((0,.42,0),(.24,.24,.18)),Ell((0,.14,0),(.14,.2,.13))],.08,.012,9); M.add('root','ecb',[Ell((0,.0,0),(.19,.11,.15)),Cap((-.13,.04,.08),(0,-.06,.15),.035,.03),Cap((.13,.04,.08),(0,-.06,.15),.035,.03)],.03,.008,10); M.add(T,'ecb',[chain(lambda t,k=k,y=y:(k*.235*np.sin(.25+t*2.3),y-.05*t,.02+.19*np.cos(.25+t*2.3)),7,.022,.016) for k in(-1,1) for y in(.56,.47,.38,.29)],0); M.add(T,'ecb',Cap((0,.62,.17),(0,.24,.165),.03,.018)); M.add(T,'ecb',[Ell((0,.02+.1*i,-.17+.01*i),(.04,.045,.045)) for i in range(7)]+[Cap((0,.04+.1*i,-.19),(0,.0+.1*i,-.28),.026,.005) for i in range(7)],0)
    jir(M,s,'root','ect',(0,.02,.02),(0,-.7,.7,np.pi-.5,np.pi+.5),.4,.08,(.17,.15),.1,.06,.25,.2,4); M.add('root','vog',[Tor((0,.05,0),.18,.02,None,Rx(H)),Cap((0,.08,.17),(0,-.03,.18),.015,.015),Cap((-.04,.04,.175),(.04,.04,.175),.015,.015)])
    # cuello y calavera de pico con cresta hacia atrás
    M.add(T,'ecb',[Ell((0,.66+.05*i,.02+.035*i),(.075-.004*i,.045,.075)) for i in range(4)],.01); M.add('head','ecb',[Ell((0,.12,.03),(.125,.12,.15)),Cap((0,.1,.12),(0,.01,.34),.085,.045),Cap((0,.01,.34),(0,-.09,.4),.045,.012)],.04,.008,10); a=.05+.12*max(w*.5,h); M.add('head','ecb',[Cap((k*.06,.0-a*.4,.08),(0,-.07-a,.31),.03,.018) for k in(-1,1)],.02); M.add('head','tinta',[Ell((k*.095,.12,.12),(.03,.042,.045)) for k in(-1,1)]+[Ell((k*.035,.05,.33),(.012,.012,.03)) for k in(-1,1)]); M.add('head','ale',[Ell((k*.108,.12,.13),(.012,.015,.015)) for k in(-1,1)],0,e=.8)
    M.add('head','ecb',[chain(lambda t:(0,.17+.3*t-.1*t*t,-.02-.46*t),7,.075,.008)]+[Cap((k*.09,.17,-.03),(k*.16,.32,-.26),.04,.006) for k in(-1,1)]+[Cap((k*.1,.06,-.02),(k*.2,.04,-.18),.03,.005) for k in(-1,1)],.02)
    # alas de membrana rasgada
    for k in(-1,1):
        fl=.1*s.sn(0)+.3*w-.5*h; c=M.bone(f'al{k}',T,(k*.1,.56,-.16),Ry(k*(.4+.3*h))@Rz(k*(.1+fl))*1.32); q=lambda x,y,z=0:(k*x,y,z); M.add(c,'ecb',[Cap(q(0,0),q(.3,.42),.05,.045),Cap(q(.3,.42),q(.46,.46),.045,.035),Ell(q(.46,.47),(.06,.05,.05)),Cap(q(.44,.48),q(.4,.62),.03,.005)],.01)
        tips=[(.98,-.44),(.84,-.62),(.64,-.58),(.44,-.5),(.24,-.34)]; M.add(c,'ecb',[chain(lambda t,x=x,y=y:q(.46+(x-.46)*t+.1*np.sin(t*np.pi)*(x>.5),.46+(y-.46)*t+.12*np.sin(t*np.pi)*(x>.4)),7,.022,.006) for x,y in tips],0)
        Pm=[(.0,.02),(.3,.38),(.46,.44),(.72,.32),(.92,.0),(1.,-.46),(.9,-.3),(.85,-.64),(.76,-.38),(.65,-.6),(.56,-.36),(.45,-.52),(.36,-.26),(.25,-.36),(.16,-.12),(.02,-.2)]; M.add(c,'ecw',Poly([(k*x,y) for x,y in Pm],.012,rnd=0,bend=-.12),0,.01,14)
    cola(M,'root','ecb',(0,-.02,-.12),lambda t:(.75*np.sin(t*2.7+.1*s.sn(0))*t,-.6*np.sin(min(1,t*1.5)*1.45)+.2*max(0,t-.6),-.3*np.sin(t*3)-.1),16,.075,.014); M.add('root','ecb',[Cap((.75*np.sin(t*2.7+.1*s.sn(0))*t,-.6*np.sin(min(1,t*1.5)*1.45)+.2*max(0,t-.6)+.0,-.3*np.sin(t*3)-.12),(.75*np.sin(t*2.7+.1*s.sn(0))*t+.02,-.6*np.sin(min(1,t*1.5)*1.45)+.2*max(0,t-.6)+.12,-.3*np.sin(t*3)-.18),.026,.005) for t in np.linspace(.12,.85,9)],0)
    for n,k in KN:
        M.add('sh'+n,'ecb',Ell((k*.02,.0,0),(.1,.09,.1))); M.add('up'+n,'ecb',[Cap((0,-.02,0),(0,-.31,0),.055,.045),Ell((0,-.33,0),(.06,.055,.06))],.02,.008,10); M.add('fo'+n,'ecb',[Cap((k*.025,0,0),(k*.03,-.32,0),.045,.038),Cap((-k*.03,-.02,0),(-k*.02,-.32,.01),.03,.03),Cap((k*.05,-.05,-.03),(k*.12,.06,-.1),.025,.004)],.01,.008,10); garfio(M,'ha'+n,'ecb',k,(0,-.02,.01),.12,.026,4,.055,.5,.3,'ecm')
        M.add('th'+n,'ecm',Ell((0,-.1,.0),(.11,.17,.13)),0,.01,9); M.add('th'+n,'ecb',[Cap((k*.05,.02,.06),(k*.02,-.24,.1),.05,.035)],0,.008,10); M.add('th'+n,'ecb',Ell((0,-.27,.05),(.055,.06,.055))); M.add('sn'+n,'ecb',[Cap((0,0,.02),(0,-.2,-.07),.055,.04),Cap((0,-.2,-.07),(0,-.31,.02),.04,.05)],.02,.008,10); M.add('sn'+n,'ecb',[Cap((x*.4,-.32,.03),(x,-.335,.2),.04,.008) for x in(-.1,0,.1)]+[Cap((0,-.31,-.02),(0,-.335,-.13),.03,.006)],.01)
    c=absd(M,'haL',(0,-.05,.03),mz((-.55,-.78,.35),(-.25,.9,-.35),w) if w>h else mz((-.55,-.78,.35),(.1,-.25,1),h)); M.add(c,'cuero',Cap((0,-.17,0),(0,.05,0),.022,.022)); M.add(c,'vog',[Cap((-.11,.07,0),(.11,.07,0),.022,.022),Ell((0,-.18,0),(.035,.035,.035))]); M.add(c,'ecs',Poly([(-.045,.08),(.045,.08),(.06,.55),(.05,.72),(.0,.82),(-.06,.6)],.016,rnd=.004,bev=.03)); M.add(c,'ecm',Box((0,.32,0),(.01,.2,.022),.004))
# ---------- El Fragmento sin Color ----------
mat('frg','18141e 38323e 645c6a 948c98 beb6be e0dadc fffcf8','crys'); mat('frn','08060c 16121c 28222e','cloth'); mat('frc','2a2430 544c58 847c84','metal')
def esq(M,b,L,mt='frg',fl=.55): [M.add(b,mt,Cry(a,e,r,m=.36,n=4,flat=fl)) for a,e,r in L]
@modelo('fragmento_sin_color',size=tam(96,104,102,116))
def f(M,s):   # aro roto, coraza de esquirlas, dos manos sueltas y cadenas
    M.tilt=.12; w,h=min(1,s.wind),s.hit; fl=.05*s.sn(0); M.bone('b','w',(0,1.0+fl+.06*w,.12*h-.08*w-.1*s.hurt),Rx(-.12*w+.16*h+.06*s.wk)@Rz(.03*s.sn(.5))); M.bone('ar','b',(0,.6+.03*s.sn(1),0),Ry(.5*s.wk*s.sn(0)*.4+1.2*h)@Rx(.04)); n=10
    M.add('ar','frg',[Con((np.sin(a)*.2,np.cos(a)*.2,0),[V(np.cos(a),-np.sin(a),0),V(-np.cos(a),np.sin(a),0),V(np.sin(a),np.cos(a),.3),V(np.sin(a),np.cos(a),-.3),V(-np.sin(a),-np.cos(a),.3),V(-np.sin(a),-np.cos(a),-.3),V(0,0,1),V(0,0,-1)],[.066,.066,.055,.055,.052,.052,.05,.05],.1) for a in np.arange(n)*TAU/n],0)
    # coraza
    esq(M,'b',[((0,.38,-.02),(0,-.04,.12),.095),((0,.04,.02),(0,-.5,.06),.08),((0,.36,-.12),(0,-.3,-.14),.09)]+[((k*x0,y0,z),(k*x1,y1,z-.05),r) for k in(-1,1) for x0,y0,x1,y1,z,r in((.08,.33,.72,.42,.02,.07),(.1,.27,.6,.2,.05,.06),(.09,.22,.44,.04,.07,.05),(.06,.34,.54,.6,-.06,.045),(.12,.38,.36,.62,.04,.035),(.1,.3,.64,.31,-.03,.05),(.04,.02,.27,-.26,.05,.045),(.03,.02,.17,-.2,.1,.04),(.06,.1,.36,-.1,.02,.045),(.05,.3,.4,.38,-.14,.06),(.08,.32,.03,.08,.15,.05))])
    M.add('b','frn',[Dia((0,.21,.19),(.075,.085,.04)),Dia((0,.02,.15),(.06,.08,.04)),Ell((0,.18,0),(.13,.18,.1))]); esq(M,'b',[((-.09,.3,.16),(0,.12,.23),.035),((.09,.3,.16),(0,.12,.23),.035)])
    # cadenas y gotas de piedra
    for j,(x,z,L) in enumerate(((-.16,.05,.5),(.16,.05,.52),(-.09,-.06,.62),(.1,-.05,.58),(-.22,-.04,.38),(.22,-.02,.4))): P=lambda t:(x*(1+.25*np.sin(t*4+s.t+j)),-.1-L*t,z+.04*np.sin(t*5+s.t*1+j)-.15*s.wk*t); M.add('b','frc',[Tor(P(t),.02,.0085,None,Ry(H*(i%2))) for i,t in enumerate(np.linspace(0,1,int(L*26)))],0); q=P(1.05); M.add('b','frg',Dia(q,(.028,.06,.028)),0)
    M.add('b','frg',Dia((0,-.72+.03*s.sn(2),.03),(.045,.13,.045)),0)
    for j in range(11): a=j*TAU/11+.3; r=.44+.1*np.sin(j*2.2); y=-.25+1.15*((j*.618)%1); M.add('b','frg',Dia((np.sin(a)*r,y+.035*s.sn(j*1.3),np.cos(a)*r*.6),(.026,.055+.02*(j%2),.024)),0)
    # manos sueltas: antebrazo de piedra y dedos largos que se cierran en garra hacia dentro
    for k in(-1,1):
        q=V(k*(.62+.1*w-.28*h),-.08+.42*w-.12*h+.04*s.sn(k),.12-.05*w+.5*h); c=M.bone(f'ma{k}','b',tuple(q),Ry(-k*.25)@Rx(-.9*h)@Rz(k*(.1+2.5*w-.2*h))*1.25); mu=lambda t:V(k*.14*np.sin(t*2.2),-.26*t,0)
        M.add(c,'frg',[Rock(tuple(mu(t)),(.062+.018*np.sin(t*3),.06,.055),None,i) if 0 else Ell(tuple(mu(t)),(.055+.025*np.sin(t*3),.055,.05)) for i,t in enumerate(np.linspace(0,1,5))],.01,.01,10); M.add(c,'frn',Ell((0,.045,0),(.035,.025,.035)))
        o=mu(1.)
        for i in range(4):
            a=-.55+.36*i; L=.1-.008*abs(i-1.5); p=o+V(k*.055*(1.4-i),-.03,.03*(i-1.5)); d=lambda m:V(-k*np.sin(a*.35+.55*m+.2*h),-np.cos(a*.35+.55*m+.2*h),.1*(i-1)); P=[p]; [P.append(P[-1]+d(m)*L) for m in range(3)]; M.add(c,'frg',[Cap(tuple(P[m]),tuple(P[m+1]),.032-.006*m,.027-.008*m) for m in range(3)]+[Ell(tuple(P[m]),(.034-.005*m,)*3) for m in(1,2)],0,.004,12)
        M.add(c,'frg',[Cap(tuple(o+V(-k*.04,.06,.03)),tuple(o+V(-k*.13,.0,.05)),.03,.026),Cap(tuple(o+V(-k*.13,.0,.05)),tuple(o+V(-k*.17,-.09,.06)),.026,.01)],0)
    if h>.5: [M.add('b','frg',Cry((k*.1,.0,.3),(k*(.2+.1*j),-.25+.2*j,.75+.1*j),.04,m=.4),0) for k in(-1,1) for j in range(3)]
# ---------- La Sierpe de Tormenta ----------
mat('sie','1c1c28 343442 545464 7a7a8a a4a4b2 d0d0da','scale'); mat('siv','4c4448 847a78 beb4aa e6ded0 fffaf0','horn'); mat('sip','3c364a 6e6880 a29cb2 cec8d8 ece8f0 ffffff','feather'); mat('sih','4a4040 807470 b8aca0 e4dccc fffcf0','horn')
def asta(M,b,mt,k,p,P,ram,r=.04): f_=lambda t:tuple(V(*p)+V(k,1,1)*V(*[np.interp(t,np.linspace(0,1,len(P)),[q[i] for q in P]) for i in range(3)])); M.add(b,mt,chain(f_,9,r,r*.35),0); [M.add(b,mt,[Cap(f_(t),tuple(V(*f_(t))+V(k*x*.55,y*.6,z*.6)),r*.62,r*.45),Cap(tuple(V(*f_(t))+V(k*x*.55,y*.6,z*.6)),tuple(V(*f_(t))+V(k*x*.8,y*1.15,z)),r*.45,.005)],0) for t,x,y,z in ram]; return f_
@modelo('sierpe_lienzo',size=tam(99,104,94,116))
def f(M,s):
    w,h=min(1,s.wind),s.hit; M.tilt=.2; ph=s.t; n=30; z0=-.1
    # cuerpo enroscado y cuello en S
    co=lambda t:V(.45*np.cos(-2.6+t*10.6)*(1-.36*t),.15+.3*t+.015*np.sin(ph+t*9),z0+.36*np.sin(-2.6+t*10.6)*(1-.36*t)); e=co(1.)
    hd=V(.03*s.sn(0),1.42+.04*s.sn(0)+.1*w-.55*h,.2-.22*w+.66*h-.1*s.hurt)
    def cu(t): p0,p1,p2,p3=e,e+V(.2,.34,.1),V(-.05,.95-.2*h,-.62-.12*w+.4*h),hd; u=1-t; return p0*u**3+3*p1*u*u*t+3*p2*u*t*t+p3*t**3+V(.05*np.sin(t*5+ph)*np.sin(t*np.pi),0,0)
    M.add('w','sie',chain(lambda t:tuple(co(t)),n,0,0,rf=lambda t:.03+.125*min(1,t*2.6)**.7),.0,.012,11); M.add('w','sie',chain(lambda t:tuple(cu(t)),14,.185,.14),.01,.012,11)
    def nor(t): d=cu(min(1,t+.03))-cu(max(0,t-.03)); d=d/ln(d); q=V(0,0,1)-d*d[2]; q=q/max(ln(q),1e-3); return d,q
    for t in np.linspace(.02,.96,15): d,q=nor(t); p=cu(t)+q*(.185-.045*t)*.6; M.add('w','siv',Ell(tuple(p),(.135-.03*t,.046,.1-.02*t),None,np.stack([np.cross(d,q),d,q],1).astype(F)),0)   # panza a placas
    M.add('w','siv',[Ell(tuple(co(t)+V(0,-.03,0)+(co(t)-V(0,co(t)[1],z0))*.24),(.062,.05,.062)) for t in np.linspace(.1,.98,34)],.02)
    # crin de plumas: lomo del cuello, cuerpo y cola
    g=np.random.RandomState(4)
    for j,t in enumerate(np.linspace(.1,1.,17)):
        d,q=nor(t); lat=np.cross(d,q)
        for k in(-1,0,1): a=-q*.9+lat*k*.8-d*.55; a=a/ln(a); L=(.3+.26*t)*(1+.2*g.uniform(-1,1)); p=cu(t)-q*.07+lat*k*.08; hoja(M,'w','sip',tuple(p),tuple(a+V(.05*s.sn(j),-.2,0)),tuple(-q+lat*k),L,.085)
    for j,t in enumerate(np.linspace(.03,.9,15)):
        p=co(t); o=V(p[0],0,(p[2]-z0)*1.2); o=o/ln(o); dd=co(t)-co(min(1,t+.02)); dd=dd/max(ln(dd),1e-3); hoja(M,'w','sip',tuple(p+V(0,.08,0)+o*.03),tuple(o*.35+dd+V(0,.22-.25*(j%2)+.05*s.sn(j),0)),(0,1,0),.3,.075)
    q=co(0); M.add('w','sip',[Cap(tuple(q),tuple(q+V(x,.04+.12*abs(i-1.5)*.4,.06+.12*i)),.055,.006) for i,x in enumerate((-.22,-.28,-.24,-.12))],0,.006,12)
    # cabeza de dragón-ciervo
    M.bone('hd','w',tuple(hd),Rx(.18-.3*w+.12*h)@Ry(.06*s.sn(.4))*1.1); a=.04+.1*max(.6*w,h); M.add('hd','siv',[Ell((0,.08,.03),(.13,.12,.15)),Cap((0,.05,.13),(0,-.01,.36),.085,.055)],.05,.006,11); M.add('hd','sie',[Ell((0,.12,-.05),(.135,.11,.14))],.02,.008,11); M.add('hd','siv',Cap((0,-.03-a*.4,.08),(0,-.05-a,.31),.06,.038)); M.add('hd','sih',[Cap((k*.05,-.02,z),(k*.055,-.085,z+.01),.014,.003) for k in(-1,1) for z in(.2,.27,.34)]); M.add('hd','tinta',[Ell((k*.1,.09,.13),(.03,.024,.04)) for k in(-1,1)]+[Ell((k*.035,.035,.39),(.014,.012,.02)) for k in(-1,1)]); M.add('hd','ale',[Ell((k*.112,.09,.142),(.016,.014,.02)) for k in(-1,1)],0,e=.85)
    M.add('hd','sip',[Cap((np.sin(b_)*.1,.08+.02*np.cos(b_*2),-.06),(np.sin(b_)*(.36+.1*(i%2)),.12+.3*np.cos(b_)*.9-.08,-.24-.05*(i%2)),.05,.006) for i,b_ in enumerate(np.linspace(-2.5,2.5,15))],0,.006,12); M.add('hd','sip',[Cap((0,.16,.06-.08*i),(0,.32-.02*i,-.04-.12*i),.05,.006) for i in range(4)],0)
    for k in(-1,1):
        asta(M,'hd','sih',k,(.07,.17,-.03),[(0,0,0),(.12,.12,-.05),(.28,.2,-.1),(.4,.36,-.14)],[(.3,.02,.2,.04),(.5,-.05,.24,.02),(.55,.18,.02,-.05),(.75,.0,.2,.0),(.8,.18,.05,.0)],.036)
        M.add('hd','siv',chain(lambda t:(k*(.05+.36*np.sin(t*2.2)),-.0-.3*t+.16*np.sin(t*5+ph*0+.4*s.sn(k)),.34-.16*t),14,.012,.005),0)
        M.add('hd','sip',[chain(lambda t,y=y,o=o:(k*(.13+.12*t),.0-y*t,-.05-.05*t+.05*np.sin(t*4+ph+o)),6,.016,.012) for y,o in((.34,0),(.5,1))],0); [M.add('hd','sip',Poly([(-.035,.03),(.035,.03),(.045,-.09),(0,-.05),(-.045,-.09)],.012,(k*.25,-y,-.1+.05*np.sin(4+ph+o)),None),0) for y,o in((.34,0),(.5,1))]
# ---------- Yarak, el Gran Simio ----------
mat('yak','08080a 16161a 28272c 403e44 5e5b62 827e86 aca8ae','fur'); mat('yac','0a0a0c 1c1c20 34333a 504e58 76737e a4a0aa','skin'); mat('yah','142008 2a3c10 48601a 6e8a2a 98b040 c8d878','skin'); mat('yao','4a240c 7e4014 b4642a dc9458','skin')
def hoja(M,b,mt,p,d,n,L,w): from modelos_20_muestra import mecha as me; M.add(b,mt,me(p,d,n,L,w,.4,.36,.14),0,.0,12)
@modelo('yarak',size=tam(88,88,112,84))
def f(M,s):   # gorila de roca con manto de hojas y brazaletes de oro; se golpea el pecho y aplasta
    from modelos_02_golems import golem; w,h=min(1,s.wind),s.hit; b=M.bone('b','w',(0,.62+.03*abs(s.st)+.16*w-.08*h+.012*s.br,.2*h-.12*w-.1*s.hurt),Rx(.34-.5*w+.3*h-.15*s.hurt)@Rz(.05*s.st))
    M.add(b,'yak',[Ell((0,.1,.06),(.5,.42,.36)),Ell((0,-.16,-.2),(.38,.3,.32)),Ell((0,.34,-.0),(.44,.24,.3))],.12,.02,11); M.add(b,'yac',[Ell((k*.18,.12,.33),(.19,.15,.1)) for k in(-1,1)],.04,.008,10)
    for k in(-1,1):   # brazos: apoyan los nudillos; al atacar los levanta y aplasta
        up=w*1.15-0*h; ph=0 if k>0 else np.pi; lf=max(0,np.sin(s.t+ph))*.14*s.wk; dz=-.2*np.cos(s.t+ph)*s.wk; A=V(k*.46,.22,.1); F=V(k*(.62-.2*w-.12*h),.15+lf+1.25*w,.34+dz-.06*w+.5*h); a=loc(M,b,F); m=(A+a)/2+V(k*(.2-.06*w),.05,-.12+.1*w); M.add(b,'yak',[Ell((k*.44,.22,.06),(.24,.24,.25)),Cap(tuple(A),tuple(m),.2,.165)],.06,.02,11); M.add(b,'yak',Cap(tuple(m),tuple(a),.165,.15),.0,.018,11); u=a-m; L=float(ln(u)); u=u/L; c=M.bone(f'fo{k}',b,tuple(m),look(-u,(0,0,1)))
        M.add(c,'yao',Cone((0,-L*.88,0),(0,-L*.42,0),.2,.185)); M.add(c,'vog',[Tor((0,-L*q,0),.195,.028,None,Rx(H)) for q in(.44,.86)]+[Box((np.sin(z)*.195,-L*.65,np.cos(z)*.195),(.045,.05,.02),.008,None,Ry(z)) for z in np.arange(6)*TAU/6]); M.add(c,'zafi',[Dia((np.sin(z)*.22,-L*.65,np.cos(z)*.22),(.022,.03,.02)) for z in np.arange(3)*TAU/3])
        d=M.bone(f'ma{k}','w',tuple(F),Rx(.3*lf*5-.9*w+.1*h)*1.18); M.add(d,'yac',[Ell((0,.0,0),(.16,.13,.15))]+[Cap((x,.02,.1),(x,-.1,.11),.05,.046) for x in(-.11,-.037,.037,.11)]+[Cap((-k*.14,.0,.06),(-k*.08,-.07,.13),.05,.04)],.0,.008,10)
        pata(M,s,b,'yak',(k*.24,-.24,-.2),k*.3,-.26,ph+np.pi,.17,1,'yac',None,pz=.13,largo=.2,r2=.12); [M.add(M.P[-1].bone,'dvp',Ell((x,.05,.34),(.035,.035,.04))) for x in(-.1,-.03,.04,.1)]
    # cabeza
    M.bone('hd',b,(0,.4,.36),Rx(-.3-.1*w+.05*h)@Ry(.06*s.sn(0))*1.12); a=.05+.04*s.br+.07*max(w,h); M.add('hd','yak',[Ell((0,.13,-.03),(.2,.22,.2)),Ell((0,.28,-.06),(.11,.13,.14))],.08,.015,12); M.add('hd','yac',[Ell((0,.13,.12),(.15,.055,.09)),Ell((0,-.02,.15),(.13,.085,.1)),Ell((0,-.12-a,.12),(.115,.055,.09)),Ell((0,.05,.19),(.075,.05,.05))],.02,.005,11); M.add('hd','boca',Ell((0,-.075-a*.5,.175),(.09,.03+a*.55,.06)),0); M.add('hd','yac',[Cap((k*.1,-.03,.17),(k*.1,-.1-a,.14),.03,.03) for k in(-1,1)]); M.add('hd','colm',[Cap((k*.055,-.05,.225),(k*.055,-.12,.23),.02,.004) for k in(-1,1)]+[Cap((k*.05,-.095-a,.2),(k*.05,-.04-a,.215),.018,.004) for k in(-1,1)]+[Box((x,-.055,.235),(.013,.014,.01),.003) for x in(-.022,.0,.022)]); M.add('hd','tinta',[Ell((k*.065,.085,.185),(.045,.025,.03)) for k in(-1,1)]+[Ell((k*.03,.04,.24),(.014,.012,.012)) for k in(-1,1)]); M.add('hd','ale',[Ell((k*.065,.083,.208),(.03,.011,.015),None,Rz(k*.25)) for k in(-1,1)],0,e=.85); M.add('hd','vog',[Tor((k*.21,.07,.02),.055,.026,None,Ry(H)) for k in(-1,1)]+[Ell((k*.22,.07,.02),(.03,.045,.045)) for k in(-1,1)])
    M.add(b,'vog',[Cap((k*.3,.36,.24),(0,.04,.44),.022,.022) for k in(-1,1)]+[Dia((0,.02,.45),(.08,.09,.05))]); c=M.bone('tb',b,(0,-.12,.3),Rx(-.25-.2*abs(s.st))); M.add(c,'yah',Poly([(-.09,.04),(.09,.04),(.05,-.3),(0,-.38),(-.05,-.3)],.016,rnd=.004)); M.add(c,'vog',Cap((-.1,.03,.02),(.1,.03,.02),.02,.02))
    # manto de hojas en filas, de la nuca a la cintura
    g=np.random.RandomState(5)
    for r,(y,z,R1,R2,n,an) in enumerate(((.62,.02,.2,.2,8,2.6),(.52,-.02,.38,.3,12,2.2),(.4,-.06,.5,.36,14,2.0),(.26,-.12,.52,.38,13,1.75),(.1,-.18,.46,.38,11,1.5),(-.06,-.24,.4,.34,9,1.25),(-.2,-.28,.3,.28,6,.9))):
        for i,a in enumerate(np.linspace(-an,an,n)+np.pi+.06*(r%2)): u=V(np.sin(a),0,np.cos(a)); p=V(np.sin(a)*R1,y,z+np.cos(a)*R2); d=u*(.55+.2*g.rand())+V(g.uniform(-.25,.25),-.75-.05*s.sn(i),0); hoja(M,b,('yah','yah','yah','yao')[g.randint(4) if g.rand()>.45 else 0],tuple(p),tuple(d),tuple(u+V(0,.5,0)),.3+.05*g.rand(),.085)
# ---------- El Sin Nombre ----------
mat('snv','1a0a24 30163e 4c265e 6c3a82 9058a4 bc88c8','cloth'); mat('snn','060308 100a14 1e1424 32243a','cloth'); mat('snm','8a8490 c8c4cc f0eef0 ffffff','horn'); mat('snr','5a0c10 a01c20 d83c34 f88068','skin'); mat('sng','6a4408 b88414 ecc038 fff09c','skin'); mat('snt','084a40 148070 30b498 90e8cc','skin')
def careta(M,b,mt,p,R,sz=1.,tipo=1): c=M.bone(f'mk{len(M.B)}',b,p,R*sz); M.add(c,mt,Poly([(-.075,.09),(.075,.09),(.08,-.01),(.045,-.085),(0,-.11),(-.045,-.085),(-.08,-.01)],.018,rnd=.01,bend=-1.6,bev=.03),0,.0,12); M.add(c,'tinta',[Ell((k*.034,.03,.018),(.02,.013,.012),None,Rz(k*.35*tipo)) for k in(-1,1)]+[Cap((x0,-.045+tipo*6*x0*x0,.022),(x1,-.045+tipo*6*x1*x1,.022),.0075,.0075) for x0,x1 in((-.04,-.014),(-.014,.014),(.014,.04))]); return c
@modelo('sin_nombre',size=tam(40,68,112,95))
def f(M,s):   # manto morado con seis máscaras; al atacar las máscaras salen volando en arco
    w,h=min(1,s.wind),s.hit; q=max(w,h); M.bone('b','w',(0,.0,.2*h-.1*w-.08*s.hurt),Rx(.03-.06*w+.12*h+.05*s.wk)@Rz(.03*s.st)); M.bone('torso','b',(0,.62,0),I3); T='torso'
    M.add('b','snn',Cone((0,.0,0),(0,.75,0),.36,.2)); M.add(T,'snv',[Ell((0,.12,0),(.27,.18,.2)),Ell((0,.2,-.02),(.22,.14,.18))],.05,.01,8)
    jir(M,s,'b','snv',(0,.78,0),np.linspace(.5,TAU-.5,13),.8,.095,(.22,.17),.24,.05,.12,.12,3,None,.7,-.5,.02,.5,'snv',1.5); jir(M,s,'b','snn',(0,.7,.0),np.linspace(-.6,.6,4),.68,.09,(.2,.17),.12,.04,.05,.05,6)
    for k in(-1,1):   # colas de tela que se retuercen
        for i,(y,L) in enumerate(((.72,.44),(.52,.5),(.34,.52),(.2,.42))): az=k*(1.35+.22*(i%2)); P=lambda t,y=y,L=L,i=i:(np.sin(az)*(.2+.05*i+L*t),y-.62*L*t+.09*np.sin(t*5+s.t+i*1.6)+.12*t*t,np.cos(az)*.1-.08*t-.12*s.wk*t); M.add('b','snv',chain(P,9,0,0,rf=lambda t:.062*(1-t)**.6+.008),.01,.006,12)
    # brazos abiertos con mano huesuda
    for k in(-1,1):
        o=V(k*.2,.18,0); e=o+V(k*(.3+.12*q),-.02+.14*w-.02*h+.02*s.sn(k),.08+.16*h); M.add(T,'snv',[Cone(tuple(o),tuple(e),.1,.13)],0,.012,9); M.add(T,'snm' if q>.4 else 'snn',[Ell(tuple(e+V(k*.05,0,.01)),(.045,.035,.04))]+[Cap(tuple(e+V(k*.07,0,.01)),tuple(e+V(k*(.17+.01*i),.05-.045*i-.06*(1-q),.03+.03*(i%2))),.016,.006) for i in range(4)],.01); jir(M,s,T,'snv',tuple(e+V(-k*.06,-.04,0)),(k*.6,k*1.6,k*2.6),.36,.045,(.09,.08),.12,.1,.1,.1,5+k)
    M.bone('head',T,(0,.36,.02),Rx(.1+.12*h-.12*w)*1.15); M.add('head','snv',[Ell((0,.08,-.03),(.18,.2,.17)),Cap((0,.22,-.03),(0,.27,-.1),.09,.03),Ell((0,-.06,-.02),(.21,.11,.18))],.06,.01,9); M.add('head','snn',Ell((0,.05,.08),(.125,.16,.1)),0); M.add('head','snv',chain(lambda t:(.135*np.sin(TAU*t),.06+.17*np.cos(TAU*t),.115+.02*np.cos(TAU*t)),14,.032,.032),0,.004,12); M.add(T,'vog',chain(lambda t:(.23*np.sin(t*2.6-1.3),.25-.1*np.cos(t*2.6-1.3),.02+.2*np.cos(t*2.6-1.3)),10,.014,.014),0)
    # seis máscaras colgadas del pecho
    for i,(mt,x,y,ti) in enumerate((('snm',-.2,.03,1),('snr',0,.05,1),('snm',.2,.03,1),('sng',-.18,-.22,1),('sng',0,-.26,1),('snt',.18,-.22,-1))):
        a=-1.25+.5*i; p0=V(x,y,.25-.5*x*x); p1=V(np.sin(a)*.62,.62+np.cos(a)*.22,.1+.4*h); t=min(1,q*1.05); p=p0*(1-t)+p1*t; careta(M,T,mt,tuple(p),Ry(x*2.2*(1-t)+.12*s.sn(i))@Rz(-a*.3*t+.05*s.sn(i*1.7)),1.3+.1*t,ti); t<.2 and M.add(T,'vog',Cap(tuple(p+V(0,.09,0)),tuple(p*V(.8,0,.8)+V(0,.2,.0)),.008,.008))
    c=M.bone('esp',T,(0,-.12,-.33),Rx(.22+.1*s.wk)); M.add(c,'vog',[Tor((0,0,0),.085,.015)]+[Cap((np.sin(a)*.09,np.cos(a)*.09,0),(np.sin(a)*.13,np.cos(a)*.13,0),.012,.004) for a in np.arange(8)*TAU/8])
    jir(M,s,'b','snv',(0,.95,-.12),np.pi+np.linspace(-.7,.7,4),.95,.1,(.14,.1),.16,.05,.14,.16,9)
# ---------- El Lienzo en Blanco ----------
mat('lzb','3e3446 6e6276 a2949e ccbec4 ece0e2 fffafa','cloth'); mat('lzn','0c0a12 1e1a28 383244 5a5266','cloth'); mat('lzo','6a5e70 a89ca8 dcd0d6 fffafc','horn')
@modelo('lienzo_blanco',size=tam(75,112,112,95))
def f(M,s):   # sudario blanco con aureola de espinas; al atacar el paño se abre y se lanza
    w,h=min(1,s.wind),s.hit; q=max(w,h); M.bone('b','w',(0,.02+.02*s.br,.26*h-.12*w-.1*s.hurt),Rx(.02-.12*w+.24*h+.05*s.wk)@Rz(.03*s.st)); M.add('b','lzn',Cone((0,0,0),(0,.85,0),.34,.16)); M.add('b','lzb',[Ell((0,.86,-.03),(.23,.2,.18))],.05,.01,8)
    jir(M,s,'b','lzb',(0,.95,-.01),np.linspace(.45,TAU-.45,12),1.02,.1,(.15,.13),.26,.05,.14,.18,3,None,.7,-.5,.02,.35,None,1.85); jir(M,s,'b','lzb',(0,1.02,0),np.linspace(.6,TAU-.6,9),.62,.1,(.13,.12),.42+.2*q,.06,.12,.16,7,None,.7,-.5,.02,.6,None,1.6); jir(M,s,'b','lzb',(0,.66,.06),np.linspace(-.35,.35,3),.62,.06,(.14,.17),.14,.05,.1,.1,4)
    for k in(-1,1):   # jirones que flotan y se enroscan
        for i,(y,L,z) in enumerate(((.78,.55,-.06),(.56,.72,.0),(.34,.7,-.1),(.18,.52,.06))):
            c=M.bone(f'jl{k}{i}','b',(k*.17,y,z),Ry(-k*(.1+.12*i))); P=lambda t,L=L,i=i:(k*L*t,-.55*L*t+.6*L*t*t*t+(.05+.05*t)*np.sin(t*5.5-s.t+i*1.5)+(.18*w-.05*h)*t,(.1*np.sin(t*4+s.t+i)-.14*s.wk*t+.2*h*t)); M.add(c,'lzb',[Ell(tuple(V(*P((j+.5)/10))),(L*.1,(.1+.015*np.sin(j*1.1))*(1-((j+.5)/10)**2.2)+.012,.022),None,Rz(np.arctan2(P((j+1)/10)[1]-P(j/10)[1],P((j+1)/10)[0]-P(j/10)[0]))) for j in range(10)],.07,.006,11)
    M.bone('head','b',(0,1.08,.03),Rx(.12+.14*h-.16*w)*1.05); M.add('head','lzb',[Ell((0,.08,-.03),(.165,.19,.165)),Cap((0,.2,-.02),(0,.28,-.04),.08,.03),Ell((0,-.08,-.02),(.19,.12,.17))],.06,.008,9); M.add('head','lzn',Ell((0,.02,.09),(.095,.17,.085)),0); M.add('head','lzb',chain(lambda t:(.11*np.sin(TAU*t),.03+.18*np.cos(TAU*t),.12+.015*np.cos(TAU*t)),14,.028,.028),0,.004,12); M.add('head','lzo',[Cap((k*.02,-.12-.05*i,.17),(k*.05,-.15-.05*i,.165),.01,.007) for k in(-1,1) for i in range(3)]); M.add('head','ale',[Ell((k*.036,.05,.165),(.014,.018*(.4+q),.01)) for k in(-1,1)],0,e=.7)
    c=M.bone('au','b',(0,1.2,-.13),Rx(-.05)@Rz(.1*s.sn(0)*.5+1.2*h*.3)); M.add(c,'lzo',Tor((0,0,0),.33,.017),0); M.add(c,'lzo',[Cap((np.sin(a)*.29,np.cos(a)*.29,0),(np.sin(a)*(.42+.07*(j%2==0)),np.cos(a)*(.42+.07*(j%2==0)),0),.016,.005) for j,a in enumerate(np.arange(14)*TAU/14)]+[Cap((np.sin(a)*.38-.035*np.cos(a),np.cos(a)*.38+.035*np.sin(a),0),(np.sin(a)*.38+.035*np.cos(a),np.cos(a)*.38-.035*np.sin(a),0),.01,.01) for a in np.arange(0,14,2)*TAU/14],0)
# ---------- Baalzor, el Archidemonio ----------
mat('adr','1c0608 40100e 6c1c18 9c3024 c85038 ec8458 ffc090','skin'); mat('adw','1a0408 48080e 80121a b8202a e04438 ff8864','skin'); mat('adh','2c1608 5e3410 9a6420 d09a3c f4d070 fff4bc','horn'); mat('adk','120a0c 241618 3c2826 5c4038','skin'); mat('adf','c83008 ff7818 ffc040 fff4a0','glow')
def alad(M,s,k,b,p,L,mt,hu,am=.12,base=.12,swp=.45):   # ala de murciélago alta con dedos curvos
    fl=am*s.sn(0)+.32*s.wind-.45*s.hit; c=M.bone(f'al{k}',b,p,Ry(k*(swp+.25*s.hit))@Rz(k*(base+fl))*L); q=lambda x,y,z=0:(k*x,y,z); M.add(c,hu,[Cap(q(0,0),q(.24,.42),.05,.042),Cap(q(.24,.42),q(.5,.52),.042,.035)],.01,.006,10); M.add(c,'adh',[Cap(q(.48,.52),q(.4,.62),.028,.005)])
    T_=[(1.02,-.5),(.8,-.46),(.6,-.38),(.4,-.3)]; f_=lambda x,y,t:q(.5+(x-.5)*np.sin(t*H)+.02*np.sin(t*np.pi),.52+(y-.52)*(1-np.cos(t*H))**1.0); M.add(c,hu,[chain(lambda t,x=x,y=y:f_(x,y,t),8,.022,.007) for x,y in T_],0)
    P=[(.0,.0),(.24,.4),(.5,.51),(.78,.42),(.95,.12),(1.02,-.48),(.92,-.24),(.8,-.45),(.71,-.2),(.6,-.37),(.51,-.14),(.4,-.29),(.3,-.08),(.14,-.2),(.02,-.14)]; M.add(c,mt,Poly([(k*x,y) for x,y in P],.01,rnd=0,bend=-.1),0,.01,12); return c
@modelo('archidemonio',size=tam(40,64,112,89))
def f(M,s):
    w,h=min(1,s.wind),s.hit; q=max(w,h); cuer(M,s,1.02,.62,.38,.62,.76,.08,1.12,.88,1.12,.36,.2,1.18,-1,'alza',.05,.5); T='torso'
    M.add(T,'adr',[Ell((k*.13,.5,.06),(.17,.13,.14)) for k in(-1,1)]+[Ell((0,.46,-.02),(.3,.22,.18)),Ell((0,.2,0),(.2,.2,.15))],.05,.006,10); M.add(T,'adr',[Ell((k*.055,.3-.085*i,.14-.01*i),(.05,.038,.03)) for k in(-1,1) for i in range(3)],.0); M.add('root','adk',Ell((0,0,0),(.22,.13,.17))); M.add(T,'vog',Tor((0,.05,0),.2,.034,None,Rx(H))); M.add(T,'adf',Dia((0,.44,.2),(.025,.08,.02)),0,e=.5)
    for a,L in((0,.42),(.75,.24),(-.75,.24),(2.2,.24),(-2.2,.24)): c=M.bone(f'fa{a}','root',(np.sin(a)*.18,.05,np.cos(a)*.17),Ry(a)@Rx(-.12-.25*abs(s.st)*(a==0))); M.add(c,'vog',Poly([(-.08,.03),(.08,.03),(.085,-L*.8),(0,-L),(-.085,-L*.8)],.014,rnd=.006)); M.add(c,'adk',Poly([(-.055,.02),(.055,.02),(.06,-L*.76),(0,-L*.9),(-.06,-L*.76)],.024,rnd=.003))
    M.add('head','adr',[Ell((0,.12,.0),(.14,.15,.14)),Ell((0,.04,.11),(.085,.075,.09)),Cap((0,.09,.12),(0,.03,.2),.05,.04)],.04,.006,11); M.add('head','adr',[Cap((k*.13,.1,.0),(k*.25,.14,-.06),.035,.006) for k in(-1,1)]); M.add('head','tinta',[Ell((k*.062,.12,.125),(.036,.02,.025),None,Rz(k*.35)) for k in(-1,1)]+[Ell((0,-.005,.185),(.045,.01+.02*q,.02))]); M.add('head','adf',[Ell((k*.062,.12,.142),(.026,.012,.018),None,Rz(k*.35)) for k in(-1,1)],0,e=.8); M.add('head','adh',[Cap((k*.03,.17,.13),(k*.04,.27,.13),.022,.005) for k in(-1,1)]+[Cap((0,-.03,.17),(0,-.12,.18),.025,.005)]); M.add('head','adk',[Cap((0,.22-.06*i,-.1),(0,.24-.1*i,-.24),.05,.008) for i in range(3)]); M.light('head',(0,.12,.3),.25,.3*(1+s.gl),FUE)
    for k in(-1,1): cuernoS(M,'head','adh',k,(.09,.2,-.0),lambda t:(.2*np.sin(t*2.5),.02+.22*t**1.5,.05*np.sin(t*2.4)),.055,9); cuernoS(M,'head','adh',k,(.12,.14,-.04),lambda t:(.16*np.sin(t*2.2),.0-.02*t+.1*t*t,-.12*t),.036,7); alad(M,s,k,T,(k*.12,.52,-.14),1.12,'adw','adr')
    P=cola(M,'root','adr',(0,-.02,-.12),lambda t:(-.62*np.sin(t*2.6+.12*s.sn(0))*t,-.62*np.sin(min(1,t*1.5)*1.42)+.22*max(0,t-.62)*2,-.25*np.sin(t*3)-.12),14,.07,.018); M.add('root','adr',Dia(P(1.),(.05,.07,.03)))
    for n,k in KN:
        M.add('sh'+n,'vog',[Ell((k*.04,.03,0),(.16,.1,.15)),Cap((k*.02,.1,.03),(k*.05,.24,.03),.03,.005),Cap((k*.1,.08,.02),(k*.2,.18,.02),.03,.005)],.01,.004,10); M.add('sh'+n,'adk',Tor((k*.05,-.02,0),.14,.02,None,Rx(H)@Ry(k*.3)))
        M.add('up'+n,'adr',[Cap((0,0,0),(0,-.3,0),.095,.075),Ell((0,-.12,.03),(.09,.1,.09))],.03,.006,10); M.add('fo'+n,'adr',Cap((0,0,0),(0,-.33,0),.08,.06),0,.006,10); M.add('fo'+n,'adk',Cone((0,-.29,0),(0,-.04,0),.09,.085)); M.add('fo'+n,'vog',[Tor((0,y,0),.088,.018,None,Rx(H)) for y in(-.05,-.17,-.29)]+[Cap((k*.07,-.17,0),(k*.17,-.09,-.03),.03,.005)]); M.add('ha'+n,'adr',Ell((0,-.05,.01),(.08,.08,.08))); dedos(M,'ha'+n,'adr',k,.75,'adk')
        q>.45 and (llamas(M,s,'ha'+n,'adf',[((np.sin(a)*.1,-.08,np.cos(a)*.1),(np.sin(a)*.2,.1+.1*q+.05*s.sn(a),np.cos(a)*.16)) for a in np.arange(7)*TAU/7],.075*q,.45),M.light('ha'+n,(0,-.05,.15),.55,.9*q,FUE))
        M.add('th'+n,'adr',Ell((0,-.1,.01),(.12,.18,.13)),0,.006,10); M.add('th'+n,'vog',[Dia((k*.03,-.1,.13),(.05,.09,.03))]); M.add('sn'+n,'adk',Cap((0,-.02,0),(0,-.24,0),.095,.08)); M.add('sn'+n,'vog',[Tor((0,-.02,0),.095,.022,None,Rx(H)),Tor((0,-.22,0),.088,.02,None,Rx(H)),Dia((0,-.1,.1),(.035,.07,.02))]); M.add('sn'+n,'adr',Ell((0,-.3,.06),(.1,.07,.16)),0,.005,10); M.add('sn'+n,'adh',[Cap((x,-.31,.18),(x*1.25,-.345,.27),.034,.006) for x in(-.065,0,.065)])
# ---------- Alce Velado ----------
mat('alv','2c2444 4a3e68 6e5e92 9284b8 b8acd6 dcd4ee','fur'); mat('alh','382c4c 5a4a72 84719c b0a0c4 d8cce4','horn'); mat('alm','363c14 5c6420 8a9234 bac060 e2e49c','skin'); mat('alt','1c3a7c 3264b4 5c9ae0 9ccaf6 def2ff','cloth')
@modelo('alce_velado',size=tuple(int(v*1.12) for v in tam(52,76,112,90)))
def f(M,s):   # astas enormes con musgo colgante y velos de luz azul
    w,h=min(1,s.wind),s.hit; cuad(M,s,.76,.42,.5); M.add('b','alv',[Ell((0,.0,-.32),(.25,.27,.32)),Ell((0,-.01,0),(.24,.25,.32)),Ell((0,.06,.26),(.28,.34,.29))],.12,.016,11)
    for sd in(-1,1): ph=0 if sd>0 else np.pi; pata(M,s,'b','alv',(sd*.13,-.08,.26),sd*.13,.3,ph,.08,1,'alh',None,alza=1.2*(1 if sd>0 else .5),pz=.1,largo=.06,r2=.05,paso=.2); pata(M,s,'b','alv',(sd*.14,-.04,-.4),sd*.15,-.44,ph+np.pi,.095,-1,'alh',None,pz=.1,largo=.06,r2=.05,paso=.2)
    H_=V(0,.5-.36*h+.06*w,.5+.18*h-.1*w); M.add('b','alv',Cap((0,.12,.28),tuple(H_),.2,.12),0,.014,11); D=H_-V(0,.12,.28); M.add('b','alt',[Ell(tuple(V(np.sin(a)*.13,-.02,.33)+D*u+V(0,-.05,np.cos(a)*.1)),(.045,.13,.05),None,Rz(np.sin(a)*.3)@Rx(-.35)) for u in(.75,.45,.15) for a in(-1.1,0,1.1)],.01,.006,12)
    M.bone('hd','b',tuple(H_+V(0,.05,.03)),Rx(.16-.3*w+.72*h)@Ry(.06*s.sn(0))*1.2); M.add('hd','alv',[Ell((0,.03,0),(.11,.12,.13)),Cap((0,.0,.08),(0,-.1,.27),.085,.058)],.04,.006,12); M.add('hd','alh',[Cap((0,-.1,.27),(0,-.12,.29),.055,.05),Cap((0,.1,.09),(0,-.03,.26),.034,.022)]); M.add('hd','alt',[Cap((x,-.14,.24),(x*1.4,-.3,.2),.022,.004) for x in(-.03,0,.03)]); M.add('hd','ale',[Ell((k*.092,.045,.085),(.02,.026,.028)) for k in(-1,1)],0,e=.7); M.add('hd','alv',[Ell((k*.18,.06,-.04),(.1,.04,.03),None,Rz(-k*.15)) for k in(-1,1)])
    for k in(-1,1):   # asta en abanico: tronco que sale de lado y siete puntas hacia arriba
        f_=lambda t:(k*(.05+.5*np.sin(t*1.6)),.12+.13*t+.2*t*t,-.02-.12*np.sin(t*3)); M.add('hd','alh',chain(f_,10,.05,.022),0)
        for t,L,x,z in((.2,.2,.0,.2),(.34,.28,-.07,.04),(.5,.32,-.04,-.06),(.68,.3,.03,.05),(.84,.27,.07,-.05),(1.,.24,.05,.03),(1.,.1,.2,.05),(.6,.14,.12,.2),(.42,.12,.02,-.2)): p=V(*f_(t)); q=p+V(k*x*.5,L*.55,z*.6); M.add('hd','alh',[Cap(tuple(p),tuple(q),.028,.021),Cap(tuple(q),tuple(p+V(k*x*1.1-k*.02,L,z)),.021,.005)],0)
        for i,(t,L) in enumerate(((.4,.22),(.55,.34),(.7,.27),(.85,.4),(.98,.3))):
            p=V(*f_(t)); sw=.03*s.sn(i)-.05*s.wk; M.add('hd','alm',chain(lambda u,p=p,L=L,sw=sw:tuple(p+V(sw*u,-L*u,-.03*u)),5,.014,.008),0); M.add('hd','alm',[Ell(tuple(p+V(sw*u+(.02 if j%2 else -.02),-L*u,-.02*u)),(.024,.03,.016)) for j,u in enumerate(np.linspace(.15,1,5))],0)
        M.add('b','alm',chain(lambda t:(k*(.24+.03*np.sin(t*9)),.24-.1*np.sin(t*np.pi)-.04*t,.38-.8*t),9,.022,.022),0); [M.add('b','alm',[Ell((k*.255,.16-.05*j,z),(.02,.036,.026)) for j in range(n)],0) for z,n in((.3,4),(.1,3),(-.1,5),(-.28,3))]
        for i,(y,z,L) in enumerate(((.1,.12,.62),(.1,-.38,.68))):   # velos: tela que cuelga y ondea
            c=M.bone(f'vl{k}{i}','b',(k*.2,y,z),Ry(k*(.5+.45*i))@Rz(k*.1*s.sn(i))); P=lambda t,L=L,i=i:(k*.75*L*np.sin(t*1.9),-.8*L*t+.16*L*np.sin(t*4.4+i)+.05*np.sin(s.t+t*4)+.25*h*t,-(.35+.5*s.wk+.3*h)*L*t); M.add(c,'alt',[Ell(tuple(V(*P((j+.5)/8))),(.024,L*.15,.105*(1-((j+.5)/8)**2.4)+.012)) for j in range(8)],.04,.006,11)
    M.add('b','alt',chain(lambda t:(.06*np.sin(s.t+t*5),.08+.34*np.sin(t*2.4)+.03*s.sn(2),-.58-.44*t+.1*np.sin(t*7)),12,0,0,rf=lambda t:.075*(1-t)**.6+.008),.01,.006,12); M.light('b',(0,0,.7),.5,.18*(1+s.gl),(120,170,255))
# ---------- Araña del Portal ----------
mat('arq','0c0a12 1a1624 2e2640 4a3a66 70549a 9c7cc8','chitin'); mat('arv','1c0838 3c1070 6420b0 9440e4 c484ff eed4ff','crys'); mat('arg','4a2c10 8a5a1c c8923c f0cc7c','skin'); mat('are','b060ff e0a8ff fff0ff','glow')
@modelo('arana_portal',size=tam(53,47,112,67))
def f(M,s):   # caparazón de placas con cristales y runa; patas lila con juntas de oro
    w,h=min(1,s.wind),s.hit; b=M.bone('b','w',(0,.44+.02*s.br+.12*w-.06*h,.26*h-.12*w-.1*s.hurt),Rx(-.3*w+.12*h)@Rz(.03*s.st)); M.add(b,'arq',[Ell((0,.0,.05),(.2,.15,.22)),Ell((0,.04,.33),(.24,.2,.2)),Ell((0,.2,-.38),(.38,.35,.42))],.04,.01,9)
    for k in(-1,1):
        for i,(c0,kn,pt) in enumerate((((.14,0,.24),(.44,.32,.52),(.5,0,.86)),((.17,0,.12),(.62,.36,.26),(.82,0,.42)),((.17,0,-.0),(.64,.36,-.1),(.88,0,-.16)),((.13,0,-.1),(.54,.34,-.46),(.72,0,-.74)))):
            ph=s.t+(np.pi if (i+(k>0))%2 else 0); lf=max(0,np.sin(ph))*.12*s.wk; dz=-.14*np.cos(ph)*s.wk; u=(1 if i==0 else .25 if i==1 else 0); up=u*(.75*w+.1*np.sin(h*np.pi)); F=V(k*pt[0],0,pt[2]+dz+.18*h*u); F=loc(M,b,F); F=F+V(0,lf+up,.1*up); A=V(k*c0[0],c0[1],c0[2]); K=V(k*kn[0],kn[1]+lf*.6+up*.55,kn[2]+dz*.5); m=K+(F-K)*.45+V(k*.06,.0,0)
            M.add(b,'arv',[Cap(tuple(A),tuple(K),.055,.06),Cap(tuple(K),tuple(m),.06,.05)],0,.004,14); M.add(b,'arv',Cap(tuple(m),tuple(F),.05,.008),0,.004,14); M.add(b,'arq',[Cap(tuple(A+(K-A)*.12+V(0,.03,0)),tuple(A+(K-A)*.8+V(0,.035,0)),.045,.045)],0,.004,12); M.add(b,'arg',[Ell(tuple(K),(.068,.062,.068)),Ell(tuple(m),(.056,.045,.056))],0)
    P=lambda a,q:V(np.sin(a)*.4*q,.2+.36*np.sqrt(max(0,1-q*q)),-.38+np.cos(a)*.42*q)
    for q,n in((.95,12),(.68,9),(.4,6)):   # placas en anillos
        for j in range(n): a=(j+.5*(n%2))*TAU/n; p=P(a,q); N=V(np.sin(a)*q,1.-.75*q,np.cos(a)*q); M.add(M.bone(f'pl{q}{j}','b',tuple(p),look(V(0,1.,.02)*(1-q*.0)-N*(N[1]/float(N@N)) if q>.45 else V(0,.2,1.)*1.,N)),'arq',Poly([(-.13,.08),(0,.12),(.13,.08),(.1,-.09),(0,-.16),(-.1,-.09)],.022,rnd=.008,bev=.05),0,.008,11)
    M.add('b','arv',[Cry(tuple(P(a,q)-V(0,.05,0)),tuple(P(a,q)+V(np.sin(a)*q*.16,L,np.cos(a)*q*.16-.04)),r) for a,q,L,r in((0,.0,.26,.07),(1.2,.5,.2,.055),(-1.2,.5,.2,.055),(2.4,.55,.22,.06),(-2.4,.55,.22,.06),(1.6,.85,.13,.05),(-1.6,.85,.13,.05),(3.14,.8,.2,.055),(.4,.75,.12,.045),(-.4,.75,.12,.045))],0)
    R=M.bone('ru','b',tuple(P(0,.6)+V(0,.02,.03)),look(V(0,1.,-.75),V(0,.75,1.))*(1+.05*s.gl)); M.add(R,'are',[Cap((0,.1,0),(.07,0,0),.013,.013),Cap((.07,0,0),(0,-.1,0),.013,.013),Cap((0,-.1,0),(-.07,0,0),.013,.013),Cap((-.07,0,0),(0,.1,0),.013,.013),Cap((0,.04,0),(0,-.17,0),.01,.01)],0,e=.75); R=M.bone('rb','b',(0,.39,-.85),look(V(0,1.,.5),V(0,.5,-1.))); M.add(R,'are',[Cap((0,.12,0),(.08,0,0),.014,.014),Cap((.08,0,0),(0,-.12,0),.014,.014),Cap((0,-.12,0),(-.08,0,0),.014,.014),Cap((-.08,0,0),(0,.12,0),.014,.014),Cap((0,.2,0),(0,-.24,0),.012,.012)],0,e=.75); M.light('b',(0,.5,0),.55,.35*(1+s.gl),PUR)
    M.add('b','arv',[Cry((k*.08,.17,.32),(k*.13,.33,.28),.045) for k in(-1,1)]+[Cry((0,.18,.34),(0,.31,.33),.04)],0); M.add('b','colm',[chain(lambda t,k=k:(k*(.1-.05*t*t),-.04-.24*t,.47+.1*np.sin(t*2.6)+.08*h),6,0,0,rf=lambda t:.05*(1-t)**.6+.006) for k in(-1,1)],0,.0,14); M.add('b','arg',Tor((0,.02,.36),.19,.018,None,Rx(-.2)),0); ojos(M,'b',[(.1,.09,.47,.034,.026),(.05,.03,.52,.022,.022),(.15,.02,.45,.02,.02)],'are',.8)
# ---------- Kaelyra, la Reina Arpía ----------
mat('kaw','2a0c40 4e1a78 7a2cb4 a448dc c880f4 ecc8ff','feather'); mat('kac','4a3040 7c5e70 b096a4 dcccd2 fff6f2','feather'); mat('kap','8a6470 c49ca2 ecd0d0 fff0ec','skin'); mat('kat','5c3e08 a87814 e8b438 ffe690','horn'); mat('kar','4a3840 8c7478 ccb8b8 f8ecec','horn')
def hojaE(M,b,mt,p,d,n,L,w,e):
    from modelos_20_muestra import mecha as me; M.add(b,mt,me(p,d,n,L,w,.4,.3,.14),0,.0,12,e=e)
@modelo('reina_arpia',size=tam(51,49,112,78))
def f(M,s):   # corona de ramas, pechera de plumas y alas moradas que llegan al suelo
    w,h=min(1,s.wind),s.hit; b=M.bone('b','w',(0,.66+.02*s.br+.12*w-.18*h,.2*h-.1*w-.1*s.hurt),Rx(.06-.18*w+.42*h-.2*s.hurt)@Rz(.03*s.st)); M.add(b,'kap',[Ell((0,.14,0),(.12,.2,.1)),Cap((0,.3,0),(0,.42,.0),.045,.04)],.05,.006,10); M.add(b,'kac',[Ell((0,-.08,0),(.14,.15,.13)),Ell((0,.2,.02),(.14,.13,.115))],.05,.012,10); pl=lambda p,d,n,L,wd,mt:hoja(M,b,mt,p,d,n,L,wd)
    [pl((np.sin(a)*.135,.3-.07*r,np.cos(a)*.11),(np.sin(a)*.25,-1,np.cos(a)*.2),(np.sin(a),.2,np.cos(a)),.13,.045,'kac') for r in range(3) for a in np.arange(9)*TAU/9+.35*(r%2)]; [pl((np.sin(a)*.12,.02-.06*r,np.cos(a)*.11),(np.sin(a)*.45,-1,np.cos(a)*.4),(np.sin(a),.2,np.cos(a)),.2,.055,'kaw' if r else 'kac') for r in range(2) for a in np.arange(9)*TAU/9]
    for a in np.linspace(-.7,.7,7): pl((np.sin(a)*.06,-.12,-.1),(np.sin(a)*.7,-.85,-.55-.2*h),(0,.5,-1),.5,.07,'kaw')
    M.bone('hd',b,(0,.48,.02),Rx(-.02-.35*h+.1*w)@Ry(.05*s.sn(0))*1.25); M.add('hd','kap',[Ell((0,.06,.02),(.115,.13,.11)),Ell((0,-.03,.045),(.07,.055,.065)),Cap((0,.05,.12),(0,.02,.14),.012,.016)],.03,.003,13,e=.12); M.add('hd','tinta',[Ell((k*.05,.065,.112),(.036,.021,.02),None,Rz(k*.22)) for k in(-1,1)]+[Cap((k*.02,.108,.128),(k*.085,.125,.105),.009,.006) for k in(-1,1)]+[Ell((0,-.045,.107),(.024,.005+.02*max(w,h),.01))]); M.add('hd','kat',[Ell((k*.05,.064,.13),(.02,.015,.012)) for k in(-1,1)],0,e=.6); [hoja(M,'hd','kac',(k*.1,.1-.04*i,.02-.05*i),(k*.5,-.45-.2*i,-.7),(k,.2,-.2),.22,.05) for k in(-1,1) for i in range(4)]; [hoja(M,'hd','kac',(np.sin(a)*.08,.17,-.03+np.cos(a)*.06),(np.sin(a)*.6,.1,-1),(0,1,0),.26,.055) for a in np.linspace(-1.,1.,4)]; M.add('hd','kat',Dia((0,.15,.115),(.022,.035,.015)))
    for k in(-1,1): [M.add('hd','kar',[Cap((k*x*.5,.15,.05-.02*i),(k*x,.15+L*.55,.02-.02*i),.02,.016),Cap((k*x,.15+L*.55,-.02*i),(k*(x*1.15),.15+L,-.02*i-.02),.014,.004),Cap((k*x,.15+L*.5,-.02*i),(k*(x+.07),.15+L*.72,.0),.011,.003)],0) for i,(x,L) in enumerate(((.05,.26),(.15,.23),(.24,.13)))]
    for k in(-1,1):   # alas: brazo claro arriba y tres capas de plumas largas
        up=.95*w-.5*h+.1*s.sn(0)+.12*s.wk*s.sn(0); c=M.bone(f'al{k}',b,(k*.11,.3,-.06),Ry(k*(.18+.5*h-.2*w))@Rz(k*(.55*up))); A=V(k*.24,.3,-.02); B=V(k*.52,.26,-.0); M.add(c,'kac',[Cap((0,0,0),tuple(A),.06,.065),Cap(tuple(A),tuple(B),.06,.035)],.02,.012,11); g=np.random.RandomState(4)
        for r,(n,L0,L1,wd,mt,z) in enumerate(((11,.7,1.16,.1,'kaw',-.03),(10,.42,.72,.095,'kaw',.0),(9,.2,.34,.08,'kac',.03))):
            for j in range(n): t=(j+.3)/n; p=(A*(t/.5) if t<.5 else A+(B-A)*((t-.5)/.5)); an=-.02+(.05+.5*t)*(1+1.4*max(0,up)); L=L0+(L1-L0)*np.sin(.25+t*1.6); d=V(k*np.sin(an),-np.cos(an),-.05-.1*(1-t)); hojaE(M,c,mt,tuple(p+V(0,-.01,z)),tuple(d),(k*.1,.45,1),L*(1+.09*g.uniform(-1,1)),wd,.3 if r<2 else .1)
        sw=.22*s.sn(0 if k>0 else np.pi)*s.wk; K=V(k*.1,-.34,.1); F=V(k*.12,-.56-(.12*w-.18*h)*.6,.02+sw+.3*h); M.add(b,'kac',Cap((k*.07,-.14,0),tuple(K),.095,.05),.0,.014,11); M.add(b,'kat',[Cap(tuple(K),tuple(F),.034,.028)]+[Cap(tuple(F),tuple(F+V(x,-.07,z)),.03,.007) for x,z in((-.08,.13),(0,.16),(.08,.13),(0,-.12))],0)
def q_(s): return s.hit+s.wind>.5
# ---------- Centinela de Aeris ----------
mat('cea','4a3c34 7e6e66 b8aaa2 e4dcd4 ffffff','stone'); mat('ceo','4a2a10 8c5420 c8883c f4cc84','metal'); mat('cec','0c4a68 1488b0 30c8e8 90f0ff e8ffff','crys'); mat('ceg','28c0e8 80f0ff f0ffff','glow'); mat('cek','141822 262e3c 40506a','skin')
CIE=(80,220,255)
def hojaA(M,c,L,W,k,cu=.12):   # cuchilla blindada: blanco, filo de oro y núcleo de cristal
    P=[(-W*.3,.1),(W*.6,.04),(W*1.05,-L*.3),(W*.85,-L*.62),(W*.1,-L*.92),(-W*.75,-L*1.08),(-W*.35,-L*.74),(-W*.3,-L*.42),(-W*.7,-L*.12)]; P=[(k*x,y) for x,y in P]; M.add(c,'ceo',Poly(P,.016,rnd=.006,bend=cu)); M.add(c,'cea',Poly([(x*.9,y*.93-.015) for x,y in P],.05,rnd=.008,bend=cu,bev=.05),0,.004,12); M.add(c,'cec',[Dia((0,-L*.3,.055),(W*.42,L*.2,.03)),Dia((W*.2,-L*.62,.05),(W*.24,L*.13,.025)),Dia((0,-L*.3,-.05),(W*.3,L*.17,.03))],0,e=.35)
@modelo('centinela_aeris',size=tam(44,51,112,112))
def f(M,s):   # guardián flotante: cuatro cuchillas unidas por luz, aureola y núcleo
    w,h=min(1,s.wind),s.hit; b=M.bone('b','w',(0,.92+.05*s.sn(0)+.1*w-.05*h,.2*h-.1*w-.1*s.hurt),Rx(.05+.12*s.wk-.15*w+.2*h)@Ry(TAU*h*.999*(1 if s.a=='attack' else 0)*0+.06*s.sn(1)))
    M.add(b,'cek',[Ell((0,.1,0),(.17,.2,.13)),Cap((0,.2,0),(0,.42,0),.07,.06)]); M.add(b,'cea',Poly([(-.26,.26),(0,.2),(.26,.26),(.22,.04),(.1,-.12),(0,-.2),(-.1,-.12),(-.22,.04)],.06,(0,0,.1),rnd=.012,bend=-1.2,bev=.12)); M.add(b,'ceo',Poly([(-.28,.28),(0,.21),(.28,.28),(.235,.03),(.1,-.15),(0,-.235),(-.1,-.15),(-.235,.03)],.035,(0,0,.08),rnd=.008,bend=-1.2)); M.add(b,'cea',Poly([(-.24,.26),(0,.34),(.24,.26),(.17,.0),(0,-.24),(-.17,.0)],.05,(0,0,-.12),Ry(np.pi),rnd=.012,bev=.12)); M.add(b,'cec',[Dia((0,.0,-.18),(.05,.12,.03))],0,e=.3)
    M.add(b,'ceg',Dia((0,.08,.2),(.075,.095,.04)),0,e=.55+.3*max(w,h)); M.add(b,'ceo',chain(lambda t:(.1*np.sin(TAU*t),.08+.125*np.cos(TAU*t),.18),12,.013,.013),0); M.light(b,(0,.08,.4),.5,.45*(1+s.gl),CIE)
    c=M.bone('cl',b,(0,-.16,0),Rx(-.1*s.wk)); M.add(c,'cek',Cap((0,.05,0),(0,-.1,0),.09,.05)); M.add(c,'ceo',Poly([(-.13,.06),(.13,.06),(.1,-.16),(0,-.42),(-.1,-.16)],.03,rnd=.006)); M.add(c,'cea',Poly([(-.1,.05),(.1,.05),(.075,-.15),(0,-.36),(-.075,-.15)],.055,rnd=.008,bev=.1)); M.add(c,'cec',[Dia((0,-.1,z),(.035,.1,.025)) for z in(-.06,.06)],0,e=.35)
    M.bone('hd',b,(0,.46,.03),Rx(.06-.15*h)@Ry(.08*s.sn(0))*1.05); M.add('hd','cek',Ell((0,.05,.02),(.11,.12,.11))); M.add('hd','cea',[Dia((0,.12,-.02),(.14,.2,.14)),Cap((0,.02,-.06),(0,.12,-.05),.12,.11)],.03,.004,12); M.add('hd','cea',[Cap((k*.09,-.05,.07),(k*.11,.08,.05),.035,.04) for k in(-1,1)]); M.add('hd','ceo',[Cap((0,.29,-.02),(0,.13,.12),.016,.02),Cap((0,.29,-.02),(0,.08,-.16),.016,.02)]); M.add('hd','ceg',[Box((0,.05,.125),(.06,.014,.012),.004)],0,e=.8); M.add('hd','cec',Dia((0,.17,.115),(.022,.04,.018)),0,e=.4); M.add(M.bone('au',b,(0,.96+.03*s.sn(1),-.02),Rx(H-.05*0+.12)),'ceg',Tor((0,0,0),.29,.028),0,e=.7)
    for k in(-1,1):
        a=.75*w-.1*h; M.add(b,'cec',[Cap((k*.2,.2,0),(k*.38,.22,0),.045,.035)],0,e=.2); c=M.bone(f'ho{k}',b,(k*.3,.24,0),Ry(k*.2)@Rz(k*(1.0+.35*a+.05*s.sn(k)))); hojaA(M,c,.36,.17,k); M.add(c,'cea',Ell((0,.0,0),(.1,.09,.1)),.0,.004,12)
        o=V(k*.5,.06,.02); R=Rz(k*(.32+1.15*a-.6*h+.05*s.sn(k)))@Rx(-.15-1.1*h-.3*s.sn(k)*s.wk); M.add(b,'cec',Cap((k*.2,.1,0),tuple(o),.04,.036),0,e=.2); M.add(b,'cec',Ell(tuple(o),(.055,.055,.055)),0,e=.3); hojaA(M,M.bone(f'cu{k}',b,tuple(o+V(k*.05,-.05,.02)),R),.64,.13,k)
        o=V(k*.13,-.3,-.05); hojaA(M,M.bone(f'cp{k}',b,tuple(o+V(k*.02*s.sn(k),-.02+.02*s.sn(1),0)),Rz(k*(.24+.3*a))@Rx(.2+.25*s.wk+.3*h)*.86),.5,.13,k); M.add(b,'cek',Cap((k*.08,-.12,0),tuple(o),.04,.035))
    if w+h>.45: M.add(b,'ceg',chain(lambda t:(.78*np.sin(-2.4+4.8*t),-.35+.03*np.sin(t*9),.62*np.cos(-2.4+4.8*t)),26,0,0,rf=lambda t:.008+.035*np.sin(t*np.pi)*(.4+h)),0,e=.65)
# ---------- Minero Espectral ----------
mat('mio','0e0e12 1e1e24 34343c 52505a 787480 a49ea6','cloth'); mat('mic','241e20 463c3c 706260 9c8a84 c8b8ae','cloth'); mat('mih','1c1c22 40404a 6c6c78 9c9caa d4d4de','metal'); mat('miw','2a160a 502c14 845022 b87c40','wood'); mat('mig','06545c 0c8c90 1cc8c0 6cf4e0 d0fff4','glow'); mat('mis','0c5c68 1c94a0 48d0d4 9cf4ec','skin'); mat('mil','b08010 f0d020 ffff90 ffffff','glow')
CYA=(60,240,220)
@modelo('minero_esp',size=tam(30,34,104,116))
def f(M,s):   # casco con lámpara, calavera cian, abrigo roto y pico
    M.tilt=.14; w,h=min(1,s.wind),s.hit; cuer(M,s,.66,.62,.36,.42,.56,.06,1.42,.62,1.2,.4,.12,1.,-1,'tajo',.06,.0,1); T='torso'
    M.add(T,'mio',[Ell((0,.24,0),(.2,.26,.15)),Ell((0,.0,0),(.2,.16,.15))],.08,.01,9); M.add(T,'mio',Cone((0,-.34,-.02),(0,.05,0),.21,.18)); M.add(T,'mic',[Cap((k*.1,.38,.12),(k*.09,-.25,.16),.034,.034) for k in(-1,1)]); M.add(T,'miw',Tor((0,-.02,0),.185,.026,None,Rx(H))); M.add(T,'vog',Box((0,-.02,.19),(.045,.038,.018),.006)); M.add(T,'mis',[Cap((0,.33,.14),(0,.2,.16),.014,.01)]+[Ell((0,.3-.07*i,.155),(.05,.012,.012)) for i in range(2)],0,e=.3)
    jir(M,s,T,'mio',(0,.08,0),np.linspace(.5,TAU-.5,9),.56,.08,(.18,.14),.16,.07,.3,.3,3,'mig',.74); jir(M,s,T,'mic',(0,.46,-.02),np.linspace(.9,TAU-.9,9),.42,.1,(.17,.13),.35,.05,.25,.3,8,None,.7,-.5,.02,.6)
    llamas(M,s,T,'mig',[((np.sin(a)*.12,-.4,np.cos(a)*.1),(np.sin(a+.3*s.sn(i))*.17,-.66-.08*(i%2)-.03*s.sn(i),np.cos(a)*.12-.18*s.wk)) for i,a in enumerate(np.arange(7)*TAU/7)],.06,.45); M.add(T,'mig',chain(lambda t:(.07*np.sin(t*6+s.t)*t,-.42-.42*t,-.02-.2*s.wk*t),9,0,0,rf=lambda t:.085*(1-t)**.7+.006),0,e=.5); M.light(T,(0,-.4,.2),.45,.4*(1+s.gl),CYA)
    M.add('head','mis',[Ell((0,.02,.0),(.13,.125,.125)),Ell((0,-.08,.05),(.085,.06,.075))],.03,.005,10,e=.12); M.add('head','tinta',[Ell((k*.055,.0,.115),(.036,.036,.03)) for k in(-1,1)]+[Dia((0,-.05,.13),(.016,.024,.02))]+[Box((x,-.105,.125),(.006,.022,.012),.002) for x in(-.045,-.015,.015,.045)]); M.add('head','blanco',[Ell((k*.055,.0,.142),(.017,.017,.012)) for k in(-1,1)],0,e=.8); jir(M,s,'head','mis',(0,.02,-.04),np.linspace(1.5,TAU-1.5,4),.12,.03,(.12,.1),.3,.06,.2,.3,5,'mig',.6)
    M.bone('cas','head',(0,.05,-.02),Rx(-.16)); M.add('cas','mih',[Ell((0,.12,-.0),(.175,.15,.18))],0,.006,10); M.add('cas','mih',[Cone((0,.07,.02),(0,.105,.015),.23,.2)]); M.add('cas','miw',Tor((0,.115,0),.178,.016,None,Rx(H))); M.add('cas','mih',[Cap((0,.27,-.1),(0,.27,.08),.014,.014)]); M.add('cas','vog',Cone((0,.17,.13),(0,.175,.225),.062,.075)); M.add('cas','mil',Ell((0,.177,.228),(.055,.055,.03)),0,e=.85); M.light('cas',(0,.17,.42),.35,.5*(1+s.gl),(255,240,140))
    for n,k in KN:
        M.add('up'+n,'mio',Cap((0,0,0),(0,-.2,0),.085,.075),0,.01,9); M.add('fo'+n,'mio',Cone((0,-.24,0),(0,0,0),.1,.07),0,.01,9); M.add('ha'+n,'mis',Ell((0,-.03,.01),(.055,.055,.055)),0,e=.2); jir(M,s,'fo'+n,'mig',(0,-.18,0),np.arange(4)*TAU/4,.12,.03,(.07,.07),.15,.1,.05,.1,4+k)
    c=M.bone('pico','ha-' if 'ha-' in M.B else 'ha'+[n for n,k in KN if k==-1][0],(0,-.04,.03),Rx(.25-.75*s.hit)@Rz(.35*(1-s.hit)*(1-s.wind))@Ry(-H*.8*(1-max(s.hit,s.wind)))*1.12); M.add(c,'miw',Cap((0,-.24,0),(0,.44,0),.024,.026),0,.0,12); M.add(c,'mih',[chain(lambda t:(0,.44-.13*(2*t-1)**2,.3*(2*t-1)),13,0,0,rf=lambda t:.055*(1-abs(2*t-1))**.55+.008)],0,.004,14); M.add(c,'miw',Box((0,.42,0),(.04,.045,.04),.01))
# ---------- setas y fuego fatuo ----------
mat('huo','400c0a 70180e a02a18 cc4428 ec7850','skin'); mat('huc','40260e 7a5028 b48448 dcb478 f8e0b0','wood'); mat('hum','8a5028 d09058 f4d098 fff2d4','skin'); mat('htA','4c0210 7c0618 a81020 d02430 f0564c','skin'); mat('htC','6a4a3c a88468 dcc0a0 f6e8d0 fffcf0','skin'); mat('hvA','280a30 461450 6e2476 963c96 c06cba','skin'); mat('hvC','241418 463038 745462 a07c88 ccaab0','wood'); mat('hvG','3c6a08 78b010 b8ec30 ecff98','glow')
def sombrero(M,b,p,R,mt,la,lu,k=1.,alt=.55,lun=((0,.25,.16),),in_=0,ec=1.): # sombrero de seta con láminas y lunares pegados a la curva
    c=M.bone(f'sb{len(M.B)}',b,p,R*k); M.add(c,mt,[Ell((0,.05,0),(1.,.16,1.)),Cone((0,.08,0),(0,alt*.62,0),.86,.5),Ell((0,alt*.62,0),(.52,alt*.34,.52))],.2,.014,8); M.add(c,la,Cone((0,-.13,0),(0,.02,0),.88,.985),0,.004,12,e=.3 if in_ else .1)
    M.add(c,la,[Cap((np.sin(a)*.3,-.14,np.cos(a)*.3),(np.sin(a)*.9,-.1,np.cos(a)*.9),.02,.03) for a in np.arange(22)*TAU/22],0,e=.4 if in_ else .1)
    y=lambda q:.02+(alt*.62+alt*.34*np.sqrt(max(0,1-(q/.52)**2)) if q<.46 else np.interp(q,(.46,.86,1.),(alt*.8,.24,.05)))
    for a,q,r in lun: M.add(c,lu,Ell((np.sin(a)*q,y(q)-.05,np.cos(a)*q),(r,r*.62,r)),0,.004,10)
    return c
LUN=[(.3,.0,.13)]+[(a,.42,.1) for a in np.arange(5)*TAU/5+.3]+[(a,.72,.11+.03*(i%2)) for i,a in enumerate(np.arange(8)*TAU/8)]+[(a,.93,.08) for a in np.arange(11)*TAU/11+.2]
REG.pop('fungido',0); REG.pop('hongo',0); REG.pop('hongo_v',0); REG.pop('libelula_reina',0)
@modelo('fungido',size=tam(40,40,111,116))
def f(M,s):   # guardián de raíces con gran sombrero y setas en la espalda
    M.tilt=.12; w,h=min(1,s.wind),s.hit; cuer(M,s,.66,.52,.34,.4,.5,.06,1.18,.74,1.1,.5,.19,1.,-1,'zarpas',.1,.5,0,.55); T='torso'; M.add(T,'huc',[Ell((0,.28,0),(.17,.17,.13)),Ell((0,.08,0),(.13,.17,.11)),Ell((0,-.06,0),(.15,.1,.12))],.07,.02,9); M.add(T,'huc',[chain(lambda t,k=k,j=j:(k*(.14-.2*t+.05*j),.42-.4*t,.11+.03*np.sin(t*3)),5,.022,.016) for k in(-1,1) for j in range(2)],.01,.008,10); jir(M,s,T,'huo',(0,-.02,0),np.arange(7)*TAU/7,.2,.07,(.15,.12),.2,.06,.1,.1,3)
    M.add('head','hum',[Ell((0,.03,.0),(.15,.17,.135)),Ell((0,-.07,.04),(.1,.09,.085)),Cap((0,.05,.13),(0,.0,.155),.016,.022)],.03,.003,13,e=.16); M.add('head','tinta',[Ell((k*.06,.05,.125),(.03,.024,.02)) for k in(-1,1)]+[Ell((0,-.08-.02*h,.118),(.035,.006+.03*max(w,h),.012))]); M.add('head','hum',[Ell((k*.052,.056,.143),(.011,.011,.008)) for k in(-1,1)],0,e=.6)
    M.add('head','huc',[Cap((k*x,.2,z),(k*(x+.02),-.2-L+.02*s.sn(j),z+.02-.08*s.wk),.024,.006) for k in(-1,1) for j,(x,z,L) in enumerate(((.13,.07,.12),(.16,.02,.2),(.17,-.05,.14)))]+[Cap((x,.2,-.12),(x*1.1,-.26,-.17),.03,.008) for x in(-.1,0,.1)],0); M.add('head','huc',[Cap((np.sin(a)*.4,.2,np.cos(a)*.38-.06),(np.sin(a)*.41,.06-.07*(i%3),np.cos(a)*.38-.06-.06*s.wk),.012,.004) for i,a in enumerate(np.arange(8)*TAU/8+1.1) if np.cos(a)<.75],0)
    sombrero(M,'head',(0,.24,-.06),Rx(-.24+.04*s.sn(0))@Rz(.03*s.sn(1)),'huo','hum','hum',.5,.72,LUN); [sombrero(M,T,(x,y,z),Rx(-.45+.2*(y<.1))@Rz(-x*1.9),'huo','hum','hum',r,.5,LUN[:7]) for x,y,z,r in((-.25,.38,-.1,.17),(.25,.36,-.1,.17),(0,.27,-.19,.2),(-.26,.16,-.12,.16),(.26,.13,-.12,.16),(-.02,.02,-.22,.17),(-.2,-.06,-.14,.13),(.2,-.08,-.14,.13))]
    for n,k in KN: M.add('up'+n,'huc',Cap((0,.02,0),(0,-.25,0),.065,.05),0,.02,10); M.add('fo'+n,'huc',Cap((0,0,0),(0,-.27,0),.05,.055),0,.02,10); garfio(M,'ha'+n,'huc',k,(0,-.0,0),.14,.02,3,.045,.5,max(w,h),'huc'); M.add('th'+n,'huc',Cap((0,.02,0),(0,-.2,0),.085,.065),0,.02,10); M.add('sn'+n,'huc',[Cap((0,0,0),(0,-.22,.0),.065,.042),Ell((0,.0,.02),(.07,.06,.065)),Ell((0,-.25,.04),(.07,.045,.09))]+[Cap((x,-.26,.09),(x*1.5,-.275,.17),.026,.008) for x in(-.05,0,.05)],.03,.012,10)
def setita(M,s,mt,h,bc,r=(.2,.2,.18)):   # cuerpo bajo con cuatro patitas y brazos
    w,hh=min(1,s.wind),s.hit; b=M.bone('b','w',(0,h+.03*abs(s.sn(0))*s.wk-.05*w+.09*np.sin(np.pi*min(1,hh)),.3*hh-.12*w-.1*s.hurt),Rx(.55*hh-.2*w)@Rz(.06*s.st)); M.add(b,mt,[Ell((0,.0,0),r),Ell((0,-.12,0),(r[0]*.95,.11,r[2]*.95))],.05,.008,8)
    for k in(-1,1):
        for z,fz in((.05,.12),(-.1,-.16)): pata(M,s,b,mt,(k*.13,-.12,z),k*(.2 if z>0 else .24),fz,(0 if k>0 else np.pi)+(np.pi if z<0 else 0),.055,1,mt,None,pz=.05,largo=.08,r2=.045,paso=.13)
        o=V(k*.17,-.02,.04); e=o+V(k*(.13+.03*w),-.07+.1*w,.06+.1*hh); f=e+V(k*.03,-.12+.16*w,.05+.08*hh); M.add(b,mt,[Cap(tuple(o),tuple(e),.045,.042),Cap(tuple(e),tuple(f),.042,.042)]+[Cap(tuple(f),tuple(f+V(k*x,-.055,.03)),.018,.008) for x in(-.03,0,.03)],.015,.006,9)
    return b
@modelo('hongo',size=tam(28,28,112,84))
def f(M,s):   # seta roja de lunares; embiste con el sombrero
    M.tilt=.1; w,h=min(1,s.wind),s.hit; b=setita(M,s,'htC',.34,'htC'); M.add(b,'tinta',[Ell((k*.085,.035,.165),(.034,.045,.025)) for k in(-1,1)]+[Ell((0,-.045,.182),(.026,.009+.03*h,.012))]+[Cap((k*.05,.1,.17),(k*.12,.085+.03*w,.145),.01,.01) for k in(-1,1)]); M.add(b,'blanco',[Ell((k*.078,.052,.186),(.013,.015,.01)) for k in(-1,1)]); M.add(b,'htC',[Cap((x,-.09,.165-x*x*2),(x*1.05,-.19+.3*x*x,.17-x*x*2),.022,.006) for x in(-.1,-.06,-.02,.02,.06,.1)])
    q=1+.05*s.sn(0)-.08*w+.08*h; sombrero(M,b,(0,.27,-.05),Rx(-.24-.1*w+.25*h+.03*s.sn(1))@Rz(.05*s.sn(0))@np.diag(V(q,1/q,q)),'htA','htC','blanco',.54,.7,LUN)
@modelo('hongo_v',size=tam(28,28,112,99))
def f(M,s):   # seta venenosa: cara de raíces entre láminas verdes que gotean
    M.tilt=.08; w,h=min(1,s.wind),s.hit; b=setita(M,s,'hvC',.42,'hvC',(.19,.26,.17)); M.add(b,'tinta',[Ell((k*.075,.09,.155),(.045,.042,.025)) for k in(-1,1)]+[Ell((0,-.06,.17),(.065,.018+.04*max(w,h),.02))]); M.add(b,'hvG',[Ell((k*.075,.09,.177),(.022,.022,.01)) for k in(-1,1)],0,e=.8); M.add(b,'hvC',[Cap((k*.02,.145,.17),(k*.13,.17,.12),.024,.018) for k in(-1,1)]); M.add(b,'hvG',[Cap((x,.15,.13),(x*1.1,.15-L-.02*s.sn(i),.17),.02,.014) for i,(x,L) in enumerate(((-.13,.2),(0,.13),(.13,.26)))],0,e=.35); M.add(b,'hvG',[Cap((x,.13,-.14),(x*1.1,.13-L,-.18),.024,.014) for x,L in((-.1,.2),(.02,.3),(.12,.22))],0,e=.3)
    q=1+.05*s.sn(0)-.08*w+.08*h; g=np.random.RandomState(3); L=[(g.uniform(0,TAU),q_,g.uniform(.06,.13)) for q_ in(.05,.2,.35,.45,.5,.6,.65,.7,.75,.8,.82,.86,.9,.9,.93,.95)]; c=sombrero(M,b,(0,.36,-.06),Rx(-.26-.1*w+.3*h+.03*s.sn(1))@Rz(.05*s.sn(0))@np.diag(V(q,1/q,q)),'hvA','hvG','hvA',.6,.74,L,1); M.add(c,'hvA',[Cap((np.sin(a)*.97,-.05,np.cos(a)*.97),(np.sin(a)*1.02,-.1-.16*(i%3==0)*(1-1.*(np.cos(a)>.2)),np.cos(a)*1.02),.07,.035) for i,a in enumerate(np.arange(15)*TAU/15)],.05,.01,9); M.light(b,(0,.12,.35),.5,.35*(1+s.gl),VER)
mat('fuA','04502e 0a7a42 14a85a 34d478 7cf49c d8ffc0','glow'); mat('fuB','2cc86c 8cffa0 e8ffc0 ffffe0','glow')
@modelo('libelula_reina',size=tam(26,32,112,99))
def f(M,s):   # fuego fatuo: calavera de luz dentro de una llama que se retuerce
    w,h=min(1,s.wind),s.hit; b=M.bone('b','w',(0,.66+.05*s.sn(0)+.08*w,.26*h-.1*w-.1*s.hurt),Rx(.5*s.wk+.45*h-.15*w)); a=s.t
    def lz(x,y,z,L,am,r,f0,up=1,bz=.25,mt='fuA',ex=0): M.add(b,mt,chain(lambda t:(x+am*np.sin(t*5.6+a+f0)*t**.8+ex*t,y+up*L*t,z-bz*t*t*L),13,0,0,rf=lambda t:r*(1-t)**.8*(1+.15*np.sin(t*9+f0))+.005),.02,.006,11,e=.3)
    M.add(b,'fuA',Ell((0,0,-.05),(.29,.27,.22)),.06,.012,10,e=.3); lz(0,.12,-.07,.74,.15,.17,0); lz(0,-.12,-.05,.58,.13,.13,2.2,-1)
    for k in(-1,1): lz(k*.17,.06,-.08,.42,.07,.09,1.4*k,1,.4,'fuA',k*.12); lz(k*.16,-.1,-.07,.36,.07,.075,2*k,-1,.5,'fuA',k*.12); lz(k*.23,-.02,-.1,.26,.05,.06,3*k,1,.7,'fuA',k*.2)
    lz(.06,.14,.02,.4,.09,.05,.3,1,.2,'fuB'); lz(-.03,-.12,.04,.34,.08,.045,2.,-1,.2,'fuB'); lz(.02,.05,-.24,.46,.09,.055,.6,1,.1,'fuB'); lz(-.02,-.03,-.24,.4,.09,.05,2.4,-1,.1,'fuB')
    M.add(b,'fuB',[Ell((0,.05,.1),(.2,.18,.15)),Ell((0,-.1,.14),(.12,.085,.09))],.04,.004,10,e=.45); M.add(b,'fuB',chain(lambda t:(.03*np.sin(t*6+a),.12+.36*t,.1-.14*t),7,0,0,rf=lambda t:.035*(1-t)+.004),0,e=.7); M.add(b,'fuB',Dia((0,.02,-.26),(.09,.14,.05)),.02,e=.7); M.add(b,'tinta',[Ell((k*.085,.03,.215),(.058,.048,.05),None,Rz(k*.4)) for k in(-1,1)]+[Dia((0,-.05,.24),(.018,.026,.02))]+[Box((x,-.13-.03*h,.222),(.0065,.026+.02*h,.012),.002) for x in(-.05,-.017,.017,.05)]); M.add(b,'fuB',[Ell((k*.08,.03,.262),(.012,.012,.008)) for k in(-1,1)],0,e=.9)
    for i in range(8): a_=i*TAU/8+(a/8 if s.a=='walk' else .25*s.sn(0)); p=V(np.sin(a_)*(.45+.25*h-.08*w),-.05+.3*np.sin(i*2.4),np.cos(a_)*.3-.05); M.add(b,'fuA',[Ell(tuple(p),(.03,.045,.03)),Cap(tuple(p),tuple(p+V(.02*s.sn(i),.11,-.02)),.026,.004)],.01,.004,8,e=.4)
    M.light(b,(0,0,.5),.8,.35*(1+s.gl),VER)
