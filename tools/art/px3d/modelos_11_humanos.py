# Enemigos humanos en estilo Poligonal (8.24). Piezas comunes y luego cada enemigo: conserva colores, arma y rasgos de su dibujo anterior.
from comun import *
from modelos_09_heroes import heroe,arma,mundo,luna
from modelos_10_humanos import Pua
from px3d import Con,Pri,Bol
H=np.pi/2; C=lambda n,b,**k: mat('q'+n,b,'plain',**k)
for n,b in dict(piel='f0b88c',pielm='b87850',pieln='7a4c34',pal='e8dcd8',neg='22222e',gri='4a5468',gro='6a6a76',ace='a8b2c4',osc='3a3e4e',oro='e0a838',bro='a87038',cue='70462a',cuo='4a2e1e',roj='b02834',vin='6a1428',azu='2f58b0',azo='283a5c',bla='e4e0dc',mor='7440a8',moo='46286c',ver='3a7a48',veo='244c34',are='b88a48',hue='d8c8a0',cel='6ab8d8',cas='6a4028',rub='e8c890',pla='c0b8cc',cop='8a4a22',ros='c8386c').items(): C(n,b)
for n,c in dict(oja='c87810 ffd040 fff4b0',ojr='a01010 f03028 ff9080',ojv='7020c0 c070ff f0d0ff',ojc='1890a8 50f0f0 d8ffff',ojg='209030 60f060 d8ffc0',fue='e06010 ffb030 fff0a0',nuc='c0a0ff f0e8ff ffffff').items(): mat('q'+n,c,'glow')
def tronco(M,s,a,b='qcue',tr='qoro',w=1.,cin=1.,fem=False,cinto=True):
    M.add('torso',a,[Pri((0,.1,0),(0,.42,.01),.18*cin,.3*w,8,.62,.39),Pri((0,.42,.01),(0,.64,-.01),.3*w,.16,8,.62,.39)]); M.add('root',a,Pri((0,-.1,0),(0,.1,0),.2*cin,.19*cin,8,.75,.39)); fem and M.add('torso',a,[Bol((k*.085,.4,.12),(.1,.095,.09),5,.3) for k in (-1,1)])
    if cinto: M.add('torso',b,Pri((0,.03,0),(0,.115,0),.215*cin,.205*cin,8,.74,.39)); M.add('torso',tr,Box((0,.072,.158*cin),(.045,.045,.02),.004))
def brazos(M,a,g='qpiel',f=None,tr=None,z=1.,r=1.,mang=0):   # a manga, f antebrazo, g mano; mang = manga ancha de túnica
    for n,k in (('L',-1),('R',1)):
        M.add('sh'+n,a,Bol((0,0,0),(.12*r,.11*r,.12*r),6)); M.add('up'+n,a,Pri((0,.04,0),(0,-.28,0),.095*r,.075*r,6))
        if mang: M.add('fo'+n,a,Pri((0,.04,0),(0,-.27,0),.08,.17*mang,6,1,.2)); tr and M.add('fo'+n,tr,Pri((0,-.24,0),(0,-.285,0),.168*mang,.178*mang,6,1,.2))
        else: M.add('fo'+n,f or a,[Pri((0,.03,0),(0,-.2,0),.075*r,.135*r,6,1,.2),Pri((0,-.2,0),(0,-.29,0),.135*r,.1*r,6,1,.2)]); tr and M.add('fo'+n,tr,Pri((0,-.17,0),(0,-.21,0),.142*r,.146*r,6,1,.2))
        M.add('ha'+n,g,[Bol((0,-.05,.01),(.1*z,.1*z,.11*z),5,.3),Pri((-k*.07*z,-.0,.05),(-k*.03,-.1*z,.12*z),.04*z,.03*z,4)])
def piernas(M,a,b,tr=None,z=1.):
    for n in 'LR':
        M.add('th'+n,a,Pri((0,.04,0),(0,-.27*M.ls,0),.125*z,.09*z,6)); M.add('sn'+n,b,[Pri((0,.05,0),(0,-.28,0),.125*z,.092*z,6,1,.2),Con((0,-.33,.07),[V(1,.25,.12),V(-1,.25,.12),V(0,1,.55),V(0,-1,0),V(0,0,-1),V(0,.2,1)],[.115*z,.115*z,.085,.06,.18,.23],.3)]); tr and M.add('sn'+n,tr,[Pri((0,-.0,0),(0,.05,0),.135*z,.137*z,6,1,.2)])
def falda(M,s,a,tr=None,L=.42,w=.16,A=(-.8,.8,-2.35,2.35),r=.13,ang=.3):
    for i,x in enumerate(A): c=M.bone(f'f{len(M.P)}','root',(np.sin(x)*r,.06,np.cos(x)*r*.8),Ry(x)@Rx(-ang-.28*abs(s.st)*(abs(x)<1)-.05*s.sn(i))); M.add(c,a,Poly([(-w*.7,.04),(w*.7,.04),(w*1.15,-L),(-w*1.15,-L)],.018,rnd=0)); tr and M.add(c,tr,Poly([(-w*1.13,-L+.03),(w*1.13,-L+.03),(w*1.17,-L-.02),(-w*1.17,-L-.02)],.024,rnd=0))
def tela(M,s,a,tr=None,L=.46,w=.08,em=None):   # paño central
    c=M.bone(f't{len(M.P)}','root',(0,.05,.19),Rx(-.3-.3*abs(s.st))); M.add(c,a,Poly([(-w,.04),(w,.04),(w*1.2,-L),(0,-L-.06),(-w*1.2,-L)],.022,rnd=0)); tr and M.add(c,tr,[Box((q*w*1.08,-L*.45,.004),(.012,L*.5,.024),.001,None,Rz(q*.02)) for q in (-1,1)]); em and M.add(c,em,Dia((0,-.2,.03),(.045,.07,.014))); return c
def tunica(M,s,a,tr=None,r0=.2,r1=.4,ab=None,cola=0,n=8):   # túnica o vestido hasta el suelo (ab = color de la abertura)
    c=M.bone('tun','root',(0,.06,0),Rx(-.05*s.wk-.1*s.hit)@Rz(.05*s.st)); L=.06+M.B['root'][1][1]-0; ld=float(L)+M.dy-.02
    M.add(c,a,[Pri((0,-ld,-.03*cola),(0,0,0),r1,r0,n,.82,.39)]+[Pri((np.sin(q)*r1*.86,-ld+.0,np.cos(q)*r1*.7-.03*cola),(np.sin(q)*r0*.7,-.1,np.cos(q)*r0*.6),.085,.03,4,1,.4) for q in np.linspace(-2.6,2.6,7)]); tr and M.add(c,tr,Pri((0,-ld+.005,-.03*cola),(0,-ld+.06,-.03*cola),r1*1.075,r1*1.045,n,.82,.39))
    if ab: M.add(c,ab,Poly([(-.05,0),(.05,0),(.11,-ld+.02),(-.11,-ld+.02)],.02,(0,-.01,r0*.8),Rx(-np.arctan2((r1-r0)*.82,ld)),rnd=0))
    for n_ in 'LR': M.add('sn'+n_,'qcuo',Con((0,-.33,.1),[V(1,.25,.12),V(-1,.25,.12),V(0,1,.55),V(0,-1,0),V(0,0,-1),V(0,.2,1)],[.09,.09,.07,.05,.15,.2],.3))
    return c
def capa(M,s,a,L=1.,w=1.,y=.58,tr=None,rot=1):
    c=M.bone('cp','torso',(0,y,-.17),Rx(.08+.16*s.wk+.3*s.hit+.05*np.sin(s.t)))
    for i,(x,q) in enumerate(((-.17,-.34),(0,0),(.17,.34))):
        b=M.bone(f'cp{i}',c,(x*w,0,.02*abs(i-1)),Ry(-q*1.4)@Rz(q*.35*w+.03*s.sn(i))); P=[(-.11*w,0),(.11*w,0),(.2*w,-L+.05*(i==1)),(.05,-L+.12*rot),(-.08,-L-.08*rot),(-.2*w,-L+.05)]; M.add(b,a,Poly(P,.016,rnd=0)); tr and M.add(b,tr,[Cap((*P[k],0),(*P[k+1],0),.02,.02) for k in (2,3,4)])
def hombrera(M,n,a,tr=None,r=1.,pua=None,p=1):
    k=1 if n=='R' else -1; M.add('sh'+n,a,[Pri((-k*.06*r,.1*r,0),(k*.19*r,.0,0),.15*r,.18*r,6,1.,.5)]+([Pri((0,.0,0),(k*.23*r,-.11*r,0),.17*r,.18*r,6,1.,.5)] if p>1 else [])); e=(.23,-.11) if p>1 else (.19,0); tr and M.add('sh'+n,tr,Pri((k*(e[0]-.02)*r,(e[1]+.008)*r,0),(k*(e[0]+.012)*r,(e[1]-.006)*r,0),.187*r,.187*r,6,1.,.5)); pua and M.add('sh'+n,pua,Pua((k*.07*r,.1*r,0),(k*.2*r,.36*r,-.02),.07*r))
def bufanda(M,s,a,cola=True):
    M.add('torso',a,[Pri((0,.55,.02),(0,.67,.02),.25,.22,8,.85,.39),Pri((0,.66,.03),(0,.76,.02),.215,.17,8,.9,.1)])
    if cola: b=M.bone('bu','torso',(.1,.62,-.17),Rx(.55+.1*s.sn(0)+.2*s.wk)@Rz(.35+.08*s.sn(1))); M.add(b,a,Poly([(-.06,0),(.06,0),(.12,-.42),(.03,-.36),(-.07,-.46)],.02,rnd=0))
def craneo(M,p='qpiel'): M.add('head',p,Con((0,.14,0),[V(1,0,.35),V(-1,0,.35),V(1,0,-.4),V(-1,0,-.4),V(0,0,-1),V(0,.12,1),V(0,1,.1),V(0,-1,.12),V(.75,-.75,.5),V(-.75,-.75,.5),V(.55,0,.9),V(-.55,0,.9)],[.16,.16,.17,.17,.15,.155,.19,.17,.18,.18,.17,.17],.27))
def cara(M,p='qpiel',oj='qazu',ce='tinta',boca='qcuo',fem=False,ceja=1,glo=False,mask=None,bar=None,y=0):
    craneo(M,p); M.add('head',p,Pua((0,.14,.13),(0,.085,.2),.026,3))
    for k in (-1,1):
        R=Ry(k*.32); z=(.034 if not fem else .038)
        if glo: M.add('head',oj,Poly([(-.04,.016),(.04,.03),(.034,-.02),(-.034,-.02)],.01,(k*.072,.128+y,.155),R@Rz(0 if k>0 else -.18),rnd=0),0,e=.7)
        else: M.add('head','psbl',Poly([(-.04,z*.9),(.036,z),(.04,-z*.9),(-.03,-z)],.006,(k*.074,.125+y,.153),R,rnd=0),0,e=.9); M.add('head',oj,Poly([(-.02,z),(.02,z),(.018,-z),(-.018,-z)],.008,(k*.066,.125+y,.158),R,rnd=0),0,e=.45)
        ceja and M.add('head',ce,Poly([(-.05,.012),(.05,.026),(.05,.0),(-.05,-.012)],.01,(k*.078,.18+y,.15),R@Rz(k*.12*ceja) if k>0 else R@Rz(-.38*ceja),rnd=0)); M.add('head',p,Pri((k*.155,.13,-.01),(k*.2,.15,-.03),.04,.02,4)); fem and M.add('head','tinta',Poly([(-.045,.008),(.045,.008),(.05,-.008),(-.045,-.004)],.01,(k*.076,.16+y,.156),R,rnd=0))
    if mask: M.add('head',mask,[Con((0,.045,.01),[V(1,0,.35),V(-1,0,.35),V(1,0,-.4),V(-1,0,-.4),V(0,0,-1),V(0,.0,1),V(0,1,-.3),V(0,-1,.12),V(.75,-.75,.5),V(-.75,-.75,.5),V(.55,0,.9),V(-.55,0,.9)],[.168,.168,.178,.178,.158,.168,.045,.085,.13,.13,.18,.18],.27)])
    else: M.add('head',boca,Box((0,.03,.155),(.03,.007,.006) if not fem else (.022,.011,.006),.001))
    if bar: M.add('head',bar,[Con((0,.0,.06),[V(1,0,.2),V(-1,0,.2),V(0,.9,.4),V(0,-1,.2),V(0,0,1),V(0,0,-1),V(.7,-.7,0),V(-.7,-.7,0)],[.155,.155,.02,.13,.12,.1,.15,.15],.3)])
PIC=[((-.1,.31,.08),(-.15,.17,.2),.07),((.0,.34,.09),(-.045,.19,.225),.07),((.1,.32,.08),(.12,.19,.2),.07),((-.15,.28,.0),(-.27,.05,.06),.085),((.15,.28,.0),(.28,.07,.05),.085)]
def pelo(M,a,t='corto',L=.5,s=None):
    M.add('head',a,Bol((0,.23,-.045),(.2,.15,.18),7,.2)); G=list(PIC)
    if t=='corto': G+=[((-.08,.33,-.03),(-.2,.42,-.1),.08),((.07,.34,-.02),(.17,.45,-.08),.08),((0,.3,-.12),(0,.33,-.32),.09),((-.1,.2,-.12),(-.18,.02,-.2),.08),((.1,.2,-.12),(.18,.02,-.2),.08),((0,.18,-.14),(.02,.0,-.23),.09)]
    if t=='revuelto': G+=[((-.13,.32,-.04),(-.36,.33,-.06),.09),((.13,.33,-.04),(.37,.36,-.08),.09),((-.06,.35,-.05),(-.14,.54,-.1),.09),((.06,.35,-.02),(.2,.5,-.08),.09),((0,.3,-.12),(.0,.42,-.34),.1),((-.12,.22,-.12),(-.28,.08,-.26),.1),((.12,.22,-.12),(.28,.08,-.26),.1)]
    M.add('head',a,[Pua(p,q,r,4,.4,.75) for p,q,r in G])
    if t=='largo':
        for i,(x,z,l) in enumerate(((-.16,-.04,.85),(.16,-.04,.85),(-.09,-.13,1.),(.09,-.13,1.),(0,-.15,1.08))): b=M.bone(f'pe{i}','head',(x,.22,z),Rx(.1+.12*(s.wk if s else 0)+.03*(s.sn(i) if s else 0))@Rz(x*1.1)); M.add(b,a,[Pri((0,-L*l*.55,0),(0,.05,0),.095,.08,5,.7,.3),Pri((0,-L*l,0),(0,-L*l*.55,0),.012,.095,5,.7,.3)])
def capucha(M,a,osc='qneg',oj='qoja',pico=.2,cara_=True,y=0):   # capucha en punta con la cara en sombra
    M.add('head',a,[Con((0,.17,-.04),[V(1,.25,.0),V(-1,.25,.0),V(.8,.8,0),V(-.8,.8,0),V(0,.7,-.8),V(0,.25,-1),V(0,1,.1),V(0,-1,0),V(.7,0,-.7),V(-.7,0,-.7),V(0,.1,1)],[.215,.215,.24,.24,.22,.19,.235,.23,.21,.21,.13],.4),Pua((0,.3,-.1),(0,.3+pico*.6,-.16-pico),.13,4)]); M.add('head',a,Pri((0,-.12,0),(0,.0,-.02),.27,.2,8,.85,.39))
    if cara_: M.add('head',osc,Poly([(-.12,-.05),(-.15,.12),(-.09,.27),(0,.33),(.09,.27),(.15,.12),(.12,-.05),(0,-.1)],.03,(0,.03,.09),rnd=0)); [M.add('head',oj,Poly([(-.034,.014),(.034,.026),(.028,-.018),(-.028,-.018)],.012,(k*.06,.135+y,.125),Rz(0 if k>0 else -.2),rnd=0),0,e=.75) for k in (-1,1)]
    M.add('head',a,[Cap(p,q,.03,.03) for p,q in zip([(-.14,-.06,.1),(-.175,.14,.11),(-.105,.31,.1),(0,.375,.09),(.105,.31,.1),(.175,.14,.11)],[(-.175,.14,.11),(-.105,.31,.1),(0,.375,.09),(.105,.31,.1),(.175,.14,.11),(.14,-.06,.1)])])
def yelmo(M,a,tr='qoro',oj='qoja',vis='ranura',pen=None,s=None):
    M.add('head',a,[Con((0,.15,0),[V(1,0,.3),V(-1,0,.3),V(1,0,-.3),V(-1,0,-.3),V(0,0,-1),V(0,-.12,1),V(0,1,0),V(.7,.75,.2),V(-.7,.75,.2),V(0,.75,.7),V(0,.75,-.7),V(.6,0,.85),V(-.6,0,.85),V(0,-1,0)],[.185,.185,.185,.185,.185,.185,.23,.245,.245,.24,.24,.195,.195,.2],.33)])
    if vis=='ranura': M.add('head','tinta',Box((0,.13,.17),(.15,.026,.03),.004)); M.add('head',a,Box((0,.02,.185),(.018,.12,.02),.004))
    else: M.add('head','tinta',Poly([(-.13,.06),(0,.03),(.13,.06),(.12,-.01),(.035,-.03),(.025,-.19),(-.025,-.19),(-.035,-.03),(-.12,-.01)],.03,(0,.13,.165),rnd=0))
    [M.add('head',oj,Box((k*.065,.13,.2),(.028,.013,.01),.002),0,e=.75) for k in (-1,1)]; M.add('head',tr,[Box((0,.21,.17),(.16,.018,.025),.004),Pri((0,.36,-.05),(0,.21,.2),.03,.03,4)])
    if pen: M.add('head',pen,[Pua((0,.36,.02-.07*i),(0,.36+.2-.045*i,-.06-.12*i),.085,4,.4,.6) for i in range(4)] if vis!='pluma' else [])
def sombrero(M,a,b,r=.36,h=.5,cae=.3,y=.27):   # sombrero de bruja
    M.add('head',a,[Pri((0,y,0),(0,y+.035,0),r,r*.96,9,.95),Pri((0,y+.03,0),(0,y+h*.5,-.02),.19,.115,6),Pri((0,y+h*.48,-.02),(cae*.5,y+h*.85,-.06),.115,.055,6),Pua((cae*.45,y+h*.8,-.06),(cae*1.25,y+h*.78,-.08),.058,5)]); M.add('head',b,[Pri((0,y+.035,0),(0,y+.1,-.004),.2,.185,6),Box((0,y+.07,.18),(.04,.04,.016),.004)])
def corona(M,a='qoro',g='qros',y=.31,r=.17,n=7,h=.17): M.add('head',a,[Pri((0,y-.03,0),(0,y+.04,0),r,r*1.05,8)]+[Pua((np.sin(q)*r,y+.02,np.cos(q)*r),(np.sin(q)*r*1.25,y+h*(1.25 if i==0 else .9),np.cos(q)*r*1.25),.045) for i,q in enumerate(np.arange(n)*TAU/n)]); M.add('head',g,Dia((0,y+.01,r+.015),(.035,.045,.02)))
def espada(M,s,b='qace',g='qoro',L=1.1,w=.095,e=None,c=None):
    c=c or arma(M,s,(.74,-.62,.36)); M.add(c,'qcuo',Pri((0,-.2,0),(0,.06,0),.032,.032,5)); M.add(c,g,[Pri((-.17,.09,0),(.17,.09,0),.042,.042,4,.7,.78),Bol((0,-.22,0),(.048,.048,.048),5)]); M.add(c,b,Poly([(-w,.12),(w,.12),(w*1.05,L*.78),(0,L),(-w*1.05,L*.78)],.022,rnd=0,bev=.07),0,**({'e':e} if e else {})); return c
def curva(M,s,b='qace',L=.95,c=None,g='qoro'):   # cimitarra o alfanje
    c=c or arma(M,s,(.74,-.62,.36)); M.add(c,'qcuo',Pri((0,-.18,0),(0,.06,0),.03,.03,5)); M.add(c,g,Pri((-.12,.08,0),(.12,.08,0),.036,.036,4,.7,.78)); M.add(c,b,Poly([(-.05,.1),(.05,.1),(.1,L*.45),(.03,L*.8),(-.14,L),(-.12,L*.7),(-.06,L*.4)],.02,rnd=0,bev=.05)); return c
def otra(M,s,r=(.7,-.66,.3)):   # segunda arma en la otra mano (mismo gesto que la principal)
    M.kw=-M.kw; M.mano2=1; c=arma(M,s,r); M.kw=-M.kw; M.mano2=0; return c
def vara(M,s,a='qcue',L=.62,p=1.):
    w,h=min(1,s.wind),min(1,s.hit); k=M.kw; q=getattr(M,'atq',''); e=(1-w)*(1-h); D=V(k*.08,1,.05)
    A,B={'alza':((.1,1,.5),(.05,1,-.12)),'salto':((.1,1,-.2),(.05,1,.12)),'barrido':((.95,.6,-.1),(-.9,.55,.55)),'giro':((.8,.7,0),(.8,.65,.1)),'doble':((.5,1,-.25),(-.45,.75,.6)),'estoc':((.1,.25,1),(.02,.3,1))}.get(q,((.18,1,-.2),(.08,1,1.15)))
    d=D*e+V(k*A[0],*A[1:])*w+V(k*B[0],*B[1:])*h
    if q=='giro' and s.a=='atk': d=D*e+Ry(M.giro)@(d-D*e)
    c=mundo(M,'haL' if k<0 else 'haR',(0,-.05,.05),d/ln(d)); M.add(c,a,Pri((0,-L,0),(0,L*p,0),.03,.03,5)); return c
def escudo(M,s,a,tr,em,k=1,forma=0): c=M.bone('es','foR' if k>0 else 'foL',(k*.1,-.2,.1),Ry(k*.35)@Rx(.25)); P=[(-.22,.26),(.22,.26),(.23,-.05),(0,-.36),(-.23,-.05)]; M.add(c,tr,Poly([(x*1.13,y*1.1) for x,y in P],.025,(0,0,.04),rnd=0)); M.add(c,a,Poly(P,.045,(0,0,.045),rnd=0)); em and M.add(c,em,[Box((0,.02,.095),(.014,.17,.012),.002),Box((0,.12,.095),(.12,.014,.012),.002),Pri((-.12,.0,.095),(-.12,.045,.095),.05,.05,5),Pri((.12,.0,.095),(.12,.045,.095),.05,.05,5)]); return c
HU={}
def hum(id,**k): HU[id]=k; return modelo(id,fin='poli',**k)
def ladrones(M,s,a,b,cap,tur=False,ojo='qcuo'):
    heroe(M,s,hs=1.5,sx=.32,sy=.5,sp=.42,hy=.72,ls=1.15,ab=.2,lx=.14); tronco(M,s,a,'qcue','qoro',.95); brazos(M,b,'qpiel' if not tur else 'qpielm','qcue','qosc',1.05); piernas(M,b,'qcuo','qcue'); falda(M,s,a,None,.3,.15); M.add('torso','qcue',Pri((-.2,.6,.12),(.17,.12,.17),.03,.03,4,.6)); p='qpiel' if not tur else 'qpielm'; cara(M,p,ojo,mask=cap)
@hum('bandido',alto=80)
def f(M,s):
    ladrones(M,s,'qgri','qosc','qneg'); capucha(M,'qgri',cara_=False,pico=.14); M.add('torso','qoro',Dia((0,.4,.2),(.035,.05,.02))); c=arma(M,s,(.74,-.62,.36)); espada(M,s,'qace','qbro',.82,.07,c=c)
@hum('ladron',alto=80)
def f(M,s):
    ladrones(M,s,'qveo','qneg','qveo'); pelo(M,'qneg','corto'); M.add('head','qver',[Pri((0,.2,0),(0,.27,-.01),.2,.2,8)]); M.add('head','qver',Pua((.1,.23,-.16),(.24,.1,-.34),.05)); bufanda(M,s,'qver',False)
    for c in (arma(M,s,(.8,-.5,.4)),otra(M,s,(.8,-.5,.4))): espada(M,s,'qace','qcue',.52,.055,c=c)
    b=M.bone('sa','torso',(.16,.3,-.24),Rx(.1+.05*s.sn(0))); M.add(b,'qare',[Bol((0,0,0),(.2,.24,.17),6),Pri((0,.2,0),(0,.3,0),.07,.11,6)]); M.add(b,'qcue',Pri((0,.19,0),(0,.225,0),.085,.085,6))
@hum('nomada',alto=80)
def f(M,s):
    ladrones(M,s,'qare','qcop','qroj',True); hombrera(M,'R','qcop','qoro'); bufanda(M,s,'qroj',False); M.add('head','qbla',[Pri((0,.18,-.01),(0,.3,-.02),.225,.25,8),Pri((0,.29,-.02),(0,.4,-.03),.25,.14,8)]); M.add('head','qoro',[Pri((-.2,.25,.12),(.2,.31,.12),.035,.035,4),Dia((0,.29,.23),(.04,.05,.025))]); b=M.bone('tu','head',(0,.18,-.2),Rx(.3+.1*s.sn(0)+.2*s.wk)); M.add(b,'qbla',Poly([(-.12,0),(.12,0),(.17,-.36),(.02,-.3),(-.14,-.4)],.018,rnd=0)); curva(M,s,'qace',1.)
@hum('v76_carterista',alto=84)
def f(M,s):
    heroe(M,s,hs=1.55,sx=.29,sy=.5,sp=.36,hy=.72,ls=1.2,ab=.16,lx=.13); tronco(M,s,'qver','qcuo','qgro',.88); brazos(M,'qver','qpiel','qpiel',None,.95); piernas(M,'qazo','qbla'); cara(M,'qpiel','qcas','qcas'); pelo(M,'qcas','corto'); M.add('head','qneg',[Pri((0,.25,0),(0,.36,-.02),.215,.17,8),Con((0,.255,.2),[V(1,0,0),V(-1,0,0),V(0,1,.2),V(0,-1,0),V(0,0,1),V(0,0,-1)],[.13,.13,.015,.012,.09,.1],.2)]); c=M.bone('bo','ha'+('L' if M.kw<0 else 'R'),(0,-.08,.05),Rz(.2)); M.add(c,'qcue',[Con((0,-.14,0),[V(1,.2,0),V(-1,.2,0),V(0,1,0),V(0,-1,0),V(0,0,1),V(0,0,-1)],[.14,.14,.1,.1,.06,.06],.25)]); M.add(c,'qoro',Box((0,-.1,.065),(.03,.025,.012),.003))
@hum('pirata',alto=82)
def f(M,s):
    heroe(M,s,hs=1.5,sx=.34,sy=.5,sp=.44,hy=.72,ls=1.15,ab=.22); tronco(M,s,'qbla','qcue','qoro',1.); M.add('torso','qazo',[Poly([(-.1*k,.62),(-.3*k,.46),(-.22*k,.02),(-.1*k,.02)],.03,(0,0,.185),rnd=0) for k in (-1,1)]); brazos(M,'qazo','qpieln','qazo','qoro',1.1); piernas(M,'qvin','qcuo','qcue'); falda(M,s,'qazo','qoro',.42,.15,(-1.35,1.35,-2.4,2.4)); cara(M,'qpieln','qojr' if 0 else 'qroj','tinta',bar='qcas'); pelo(M,'qcas','corto'); M.add('head','qroj',[Pri((0,.2,0),(0,.3,-.02),.215,.19,8)]); M.add('head','tinta',[Poly([(-.05,.035),(.05,.035),(.03,-.045),(-.03,-.045)],.012,(.072,.128,.165),Ry(.3),rnd=0),Pri((-.16,.24,.12),(.12,.14,.17),.012,.012,4)])
    M.add('head','qneg',[Pri((0,.27,0),(0,.32,0),.36,.4,3,1.,.52),Pri((0,.3,-.02),(0,.44,-.02),.21,.15,7)]); [M.add('head','qneg',Pri((np.cos(a)*.17,.34,np.sin(a)*.17),(np.cos(a)*.25,.46,np.sin(a)*.25),.24,.2,4,.18,.78) if 0 else Poly([(-.3,-.03),(.3,-.03),(.2,.12),(0,.15),(-.2,.12)],.022,(np.sin(a)*.19,.33,np.cos(a)*.19),Ry(a)@Rx(.25),rnd=0)) for a in (0,2.09,-2.09)]; M.add('head','qoro',Dia((0,.39,.24),(.05,.06,.025))); curva(M,s,'qace',.98)
def caballero(M,s,a,b,tr,oj,pen,cap,ho=1.1,pua=None):
    heroe(M,s,hs=1.42,sx=.36,sy=.52,sp=.44,hy=.74,ls=1.2,ab=.2,lx=.16); tronco(M,s,a,b,tr,1.12); M.add('torso',a,Con((0,.42,.06),[V(.6,.2,1),V(-.6,.2,1),V(0,-.7,1),V(0,1,.4),V(1,0,0),V(-1,0,0),V(0,0,-1)],[.17,.17,.2,.2,.25,.25,.05],.35)); brazos(M,b,a,a,tr,1.1,1.05); piernas(M,b,a,tr,1.05); falda(M,s,a,tr,.32,.15); [hombrera(M,n,a,tr,ho,pua) for n in 'LR']; yelmo(M,a,tr,oj,'ranura',pen); cap and capa(M,s,cap,.98)
@hum('caballero',alto=88)
def f(M,s): caballero(M,s,'qosc','qneg','qmor','qojv','qmor','qmoo',1.1,'qmor'); tela(M,s,'qmoo','qmor',.4); espada(M,s,'qgro','qmor',1.1,.09)
@hum('caballero_e',alto=88)
def f(M,s):
    caballero(M,s,'qneg','qneg','qoro','qoja','qvin','qvin',1.15); tela(M,s,'qvin','qoro',.42); M.add('torso','qoja',luna((0,.42,.26),.075,.028,.8),.01,e=.65); M.light('torso',(0,.42,.4),.45,.3*(1+s.gl),AMB); espada(M,s,'qoja','qneg',1.12,.085,.55)
@hum('caballero_rosas',alto=88)
def f(M,s):
    C('acr','8fa6d0'); C('rsa','2c62d8'); caballero(M,s,'qacr','qazo','qbla','qojc','qazu','qazo'); tela(M,s,'qazu','qbla',.42)
    def rosa(b,p,r): M.add(b,'qrsa',[Bol(p,(r,r*.8,r),5,.2)]); M.add(b,'qcel',Pri((p[0],p[1]+r*.3,p[2]+r*.3),(p[0],p[1]+r*.75,p[2]+r*.75),r*.6,r*.2,5)); M.add(b,'qver',[Pua(p,(p[0]+k*r*1.8,p[1]-r*.7,p[2]),r*.5) for k in (-1,1)])
    rosa('torso',(0,.44,.25),.085); [rosa('sh'+n,(k*.02,.14,.1),.095) for n,k in (('L',-1),('R',1))]; rosa('head',(.15,.3,.1),.075); c=espada(M,s,'qcel','qver',1.1,.075); [M.add(c,'qver',Pua((0,.2+.2*i,.02),((-1)**i*.13,.28+.2*i,.03),.03)) for i in range(4)]
@hum('guardia_ley',alto=92)
def f(M,s):
    caballero(M,s,'qace','qazo','qoro','qojc','qazu','qazu',1.15); tela(M,s,'qazu','qoro',.44,.09); escudo(M,s,'qazu','qoro','qoro'); espada(M,s,'qace','qoro',.98,.1)
@hum('gladiador',alto=90)
def f(M,s):
    heroe(M,s,hs=1.4,sx=.38,sy=.52,sp=.5,hy=.74,ls=1.2,ab=.22,lx=.16); tronco(M,s,'qpielm','qcue','qoro',1.15,1.05); M.add('torso','qcue',[Pri((-.24,.6,.1),(.22,.14,.16),.035,.035,4,.6)]); M.add('torso','qoro',Pri((0,.38,.19),(0,.38,.235),.07,.06,6)); brazos(M,'qpielm','qpielm','qcue','qoro',1.15,1.15); piernas(M,'qpielm','qcue','qoro',1.08); falda(M,s,'qcue','qoro',.28,.12,(-.6,.6,-1.6,1.6,-2.6,2.6)); tela(M,s,'qroj','qoro',.34); hombrera(M,'R','qoro','qcue',1.1,None,2); yelmo(M,'qoro','qbro','qoja','T','qroj')
    c=vara(M,s,'qcue',.66,1.); M.add(c,'qoro',[Pri((-.17,.62,0),(.17,.62,0),.035,.035,4)]); M.add(c,'qace',[Pua((x,.6,0),(x*1.15,1.0+(.08 if x==0 else 0),0),.05,4,.4,.6) for x in (-.15,0,.15)]); M.add('haR','qare',[Tor((.02,-.2-.1*i,.03),.1+.035*i,.016,None,Rx(.3)@Rz(.4*i+.1*s.sn(i))) for i in range(4)]+[Pri((0,-.05,.03),(x,-.62,.05),.012,.012,4) for x in (-.16,-.05,.07,.18)])
@hum('campeon',alto=146)
def f(M,s):
    caballero(M,s,'qoro','qbro','qroj','qoja','qroj','qroj',1.45); tela(M,s,'qroj','qoro',.46,.1,'qoro'); [M.add('head','qoro',Pua((k*.16,.24,-.02),(k*.34,.42,-.08),.07)) for k in (-1,1)]; M.add('torso','qros',Dia((0,.42,.27),(.06,.08,.035))); espada(M,s,'qace','qoro',1.2,.13)
def maga(M,s,v,v2,tr,pl,oj,gem,pi='qpiel',cor=None,al=1.):   # vestido largo, melena y bastón con gema
    heroe(M,s,hs=1.42,sx=.27,sy=.5,sp=.36,hy=.7,ls=1.2,ab=.1,lx=.11,hip=.72); tronco(M,s,v,tr,tr,.82,.82,True); tunica(M,s,v,tr,.17,.42,v2,1); brazos(M,v,pi,None,tr,.85,.85,1.); [hombrera(M,n,v2,tr,.7) for n in 'LR']; cara(M,pi,oj,'tinta','qroj',True,.6); pelo(M,pl,'largo',.72,s)
@hum('hechicera_violeta',alto=96)
def f(M,s):
    C('pev','b098d8'); maga(M,s,'qmor','qmoo','qoro','qpev','qojv','qmor','qpal'); c=vara(M,s,'qoro',.66); M.add(c,'qoro',[Pua((0,.62,0),(np.cos(a)*.2,.8+np.sin(a)*.2,0),.045) for a in (.2,2.94,4,5.4)]); M.add(c,'qojv',Dia((0,.82,0),(.1,.14,.09)),0,e=.6); M.light(c,(0,.82,.1),.55,.35+.5*s.gl,PUR); M.add('head','qoro',[Pri((0,.25,0),(0,.28,0),.205,.205,8),Dia((0,.27,.19),(.035,.05,.03))])
@hum('hechicera_carmesi',alto=96)
def f(M,s):
    maga(M,s,'qroj','qvin','qoro','qrub','qcas','qroj'); c=vara(M,s,'qoro',.66); M.add(c,'qoro',Tor((0,.82,0),.15,.03)); M.add(c,'qojr',Bol((0,.82,0),(.105,.105,.105),6),0,e=.5); M.light(c,(0,.82,.1),.55,.35+.5*s.gl,ROJ); M.add('head','qros',[Bol((k*.19,.24,.05),(.06,.06,.05),5) for k in (-1,1)])
@hum('bruja_caldera',alto=84)
def f(M,s):
    C('piv','6aa84a'); maga(M,s,'qveo','qver','qbro','qgro','qoja','qver','qpiv'); sombrero(M,'qveo','qbro',.38,.5,.3); M.add('head','qpiv',Pua((0,.13,.14),(.0,.03,.3),.045,4)); c=vara(M,s,'qcue',.62); M.add(c,'qcue',Pri((0,.56,0),(0,.62,0),.05,.07,6)); M.add(c,'qneg',[Pri((0,.62,0),(0,.76,0),.1,.17,7),Pri((0,.76,0),(0,.8,0),.18,.18,7)]); M.add(c,'qojg',[Bol((0,.81,0),(.14,.05,.14),6),Bol((.06,.9+.02*s.sn(0),.03),(.04,.04,.04),5),Bol((-.05,.97+.02*s.sn(2),0),(.03,.03,.03),5)],0,e=.6); M.light(c,(0,.85,.1),.5,.4+.4*s.gl,VER)
@hum('morgana',alto=124)
def f(M,s):
    C('piv','6aa84a'); C('pem','9a8ca4'); maga(M,s,'qmoo','qmor','qoro','qpem','qoja','qver','qpiv'); sombrero(M,'qmor','qoro',.44,.62,.36); M.add('head','qpiv',Pua((0,.13,.14),(.0,.04,.29),.042,4)); capa(M,s,'qmor',1.05,1.1,tr='qoro'); M.add('torso','qojg',Dia((0,.5,.19),(.04,.055,.03)),0,e=.6); c=vara(M,s,'qcue',.68); M.add(c,'qcue',[Pua((0,.62,0),(k*.2,.98,0),.05) for k in (-1,1)]+[Pri((0,.6,0),(k*.17,.76,0),.045,.04,5) for k in (-1,1)]); M.add(c,'qojg',Bol((0,.88,0),(.125,.125,.125),7),0,e=.55); M.light(c,(0,.88,.12),.65,.45+.5*s.gl,VER)
@hum('dama_violeta',alto=112)
def f(M,s):
    maga(M,s,'qmor','qneg','qoro','qneg','qojv','qmor','qpal'); corona(M,'qmor','qojv' if 0 else 'qoro',.32,.16,7,.2); capa(M,s,'qmoo',1.08,1.15,tr='qoro'); c=arma(M,s,(.55,.55,.62)); [M.add(c,'qmor' if i%2 else 'qmoo',Poly([(-.022,.04),(.022,.04),(.062,.5),(0,.53),(-.062,.5)],.012,(0,0,.004*(i%2)),Rz((i-3)*.24),rnd=0)) for i in range(7)]; M.add(c,'qoro',[Pri(tuple(Rz((i-3)*.24)@V(0,.03,0)),tuple(Rz((i-3)*.24)@V(0,.55,0)),.01,.012,4) for i in range(8)]+[Bol((0,.02,0),(.045,.045,.045),5)])
@hum('dama_carmesi',alto=112)
def f(M,s):
    maga(M,s,'qroj','qvin','qoro','qneg','qojr','qroj','qpal'); corona(M,'qoro','qros',.32,.16,7,.2); capa(M,s,'qvin',1.08,1.15,tr='qoro'); M.add('torso','qvin',[Pua((k*.12,.6,-.12),(k*.3,.92,-.2),.12,4,.4,.3) for k in (-1,1)]); kb='ha'+('L' if M.kw<0 else 'R'); r=.09+.05*s.wind+.05*s.hit; M.add(kb,'qojr',[Bol((0,-.18,.08),(r,r,r),6)]+[Pua((np.cos(a)*r,-.18+np.sin(a)*r,.08),(np.cos(a)*r*2.1,-.18+np.sin(a)*r*2.1,.08),.03) for a in s.t*.5+np.arange(5)*TAU/5],0,e=.6); M.light(kb,(0,-.18,.15),.5,.4+.5*s.gl,ROJ)
def monje(M,s,v,v2,tr,oj,n_=None,al=1.,r1=.4):
    heroe(M,s,hs=1.4,sx=.3,sy=.5,sp=.36,hy=.7,ls=1.2,ab=.1,lx=.11,hip=.72); tronco(M,s,v,tr,tr,.95,.95); tunica(M,s,v,tr,.2,r1,v2); brazos(M,v,'qpal',None,tr,.9,.95,1.15); capucha(M,v,'qneg',oj)
@hum('acolito_velo',alto=90)
def f(M,s):
    monje(M,s,'qmor','qmoo','qoro','qojv'); c=vara(M,s,'qoro',.62); M.add(c,'qoro',[Pri((-.16,.64,0),(.16,.64,0),.03,.03,4)]+[Pri((x,.6,0),(x,.7,0),.03,.05,5) for x in (-.15,0,.15)]); M.add(c,'qbla',[Pri((x,.7,0),(x,.82+.05*(x==0),0),.034,.034,5) for x in (-.15,0,.15)]); M.add(c,'qfue',[Pua((x,.82+.05*(x==0),0),(x+.01*s.sn(i),.97+.05*(x==0)+.02*s.sn(i*2),0),.036) for i,x in enumerate((-.15,0,.15))],0,e=.7); M.light(c,(0,.9,.1),.55,.45+.4*s.gl,AMB)
@hum('bibliotecario_ahogado',alto=84)
def f(M,s):
    C('ahg','6a9aa8'); monje(M,s,'qazo','qcue','qbro','qojc'); [M.add('sh'+n,'qahg',Pua((k*.05,.05,.08),(k*.12,-.25,.14),.05)) for n,k in (('L',-1),('R',1))]; c=M.bone('li','ha'+('L' if M.kw<0 else 'R'),(0,-.1,.12),Rx(-.5-.6*s.hit)@Ry(-.2)); M.add(c,'qvin',[Con((k*.12,0,0),[V(1,0,0),V(-1,0,0),V(0,1,0),V(0,-1,0),V(k*.25,0,1),V(-k*.25,0,-1)],[.13,.13,.17,.17,.03,.03],.3) for k in (-1,1)]); M.add(c,'qbla',[Con((k*.115,0,.035),[V(1,0,0),V(-1,0,0),V(0,1,0),V(0,-1,0),V(k*.25,0,1),V(-k*.25,0,-1)],[.11,.11,.145,.145,.03,.03],.3) for k in (-1,1)]); M.add(c,'qcuo',[Box((k*.11,.08-.05*i,.074),(.07,.008,.008),.001,None,Ry(k*.25)) for k in (-1,1) for i in range(4)]); M.add('root','qoro',[Pri((x,-.05,.2),(x,-.22,.24),.02,.035,5) for x in (-.14,.14)])
@hum('diacono_eclipse',alto=118)
def f(M,s):
    monje(M,s,'qpla','qmoo','qoro','qoja',r1=.44); tela(M,s,'qmoo','qoro',.7,.09,'qoro'); capa(M,s,'qmoo',1.12,1.15,tr='qoro'); c=M.bone('ha','head',(0,.2,-.16),Rz(.15*np.sin(s.t))); M.add(c,'qoro',[Tor((0,0,0),.33,.03)]+[Pua((np.cos(a)*.34,np.sin(a)*.34,0),(np.cos(a)*.47,np.sin(a)*.47,0),.04) for a in np.arange(12)*TAU/12]); M.add('torso','qoja',Bol((0,.42,.2),(.06,.06,.04),6),0,e=.7); M.light('torso',(0,.42,.35),.5,.35*(1+s.gl),AMB); [M.add('ha'+n,'qoja',Bol((0,-.13,.08),(.05+.04*s.wind,)*3,5),0,e=.7) for n in 'LR']
@hum('obispo_hueco',alto=138)
def f(M,s):
    monje(M,s,'qbla','qneg','qoro','qoja',r1=.46); tela(M,s,'qazo','qoro',.78,.1,'qoro'); capa(M,s,'qvin',1.14,1.2,tr='qoro'); M.add('torso','qoro',Pri((0,.56,.0),(0,.63,.0),.27,.23,8,.8,.39)); M.add('head','qbla',Con((0,.42,-.02),[V(1,.0,0),V(-1,.0,0),V(.8,.5,0),V(-.8,.5,0),V(0,-1,0),V(0,.25,1),V(0,.25,-1)],[.19,.19,.24,.24,.12,.11,.11],.5)); M.add('head','qazo',Poly([(-.05,-.1),(.05,-.1),(.07,.12),(0,.24),(-.07,.12)],.02,(0,.42,.1),Rx(-.24),rnd=0)); M.add('head','qoro',[Pri((0,.31,-.02),(0,.36,-.02),.205,.205,8,.7,.39),Box((0,.45,.115),(.014,.09,.012),.002,None,Rx(-.24)),Box((0,.48,.11),(.05,.014,.012),.002,None,Rx(-.24))])
    c=vara(M,s,'qoro',.7); M.add(c,'qoro',[Tor((0,.88,0),.15,.032)]+[Pua((np.cos(a)*.16,.88+np.sin(a)*.16,0),(np.cos(a)*.27,.88+np.sin(a)*.27,0),.035) for a in np.arange(10)*TAU/10]); M.add(c,'qoja',Bol((0,.88,0),(.06,.06,.05),6),0,e=.7); M.light(c,(0,.88,.1),.5,.35+.5*s.gl,AMB); o='haR' if M.kw<0 else 'haL'; b=M.bone('in',o,(0,-.08,.04),Rx(.5*s.sn(0)*.4)); M.add(b,'qoro',[Pri((0,0,0),(0,-.24,0),.012,.012,4),Bol((0,-.32,0),(.085,.08,.085),6),Pri((0,-.24,0),(0,-.28,0),.03,.07,6)]); M.add(b,'qfue',Pri((0,-.31,0),(0,-.33,0),.092,.092,6),0,e=.6)
@hum('lancero_sepulcral',alto=100)
def f(M,s):
    C('ver2','5a9a90'); caballero(M,s,'qgro','qver2','qhue','qojc',None,'qver2',1.2); [M.add('head','qgro',Pua((0,.34,0),(0,.62,-.05),.07)) for _ in (0,)]; falda(M,s,'qver2',None,.5,.12,(-1.2,1.2,-2.2,2.2)); c=vara(M,s,'qhue',.72,1.05); M.add(c,'qace',[Pua((0,.72,0),(0,1.2,0),.1,4,.4,.45),Pua((0,.76,0),(.2,.92,0),.05),Pua((0,.76,0),(-.2,.92,0),.05)]); M.add(c,'qver2',Poly([(0,0),(.26,-.06),(.2,-.16),(.28,-.26),(0,-.24)],.012,(.02,.68,0),Ry(.4+.2*s.sn(0)),rnd=0))
@hum('cazador_corrupto',alto=100)
def f(M,s):
    heroe(M,s,hs=1.42,sx=.36,sy=.5,sp=.46,hy=.72,ls=1.2,ab=.22,lx=.16); tronco(M,s,'qcuo','qroj','qoro',1.05); brazos(M,'qneg','qcuo','qcue','qroj',1.1); piernas(M,'qneg','qcuo','qroj'); falda(M,s,'qcuo','qroj',.46,.14,(-.9,.9,-1.7,1.7,-2.6,2.6)); [hombrera(M,n,'qcuo','qroj',1.1) for n in 'LR']; capa(M,s,'qvin',.95,1.1); capucha(M,'qcuo','qneg','qojr',.1); M.add('head','qojr',Bol((0,.13,.13),(.065,.065,.05),6),0,e=.6); M.light('head',(0,.13,.25),.45,.35*(1+s.gl),ROJ)
    [M.add('torso','qroj',[Pri((k*.18,.55,-.12),(k*.36,.82,-.16),.05,.035,5),Pri((k*.35,.8,-.16),(k*.52,.86,-.12),.035,.02,5),Pua((k*.35,.8,-.16),(k*.36,1.04,-.18),.035),Pua((k*.5,.86,-.12),(k*.6,1.0,-.1),.022)]) for k in (-1,1)]; curva(M,s,'qhue',1.12)
@hum('cazador_caido',alto=112)
def f(M,s):
    heroe(M,s,hs=1.45,sx=.36,sy=.5,sp=.5,hy=.72,ls=1.3,ab=.2,lx=.15,two=1); tronco(M,s,'qneg','qcue','qace',1.02); M.add('torso','qosc',Con((0,.42,.05),[V(.6,.2,1),V(-.6,.2,1),V(0,-.7,1),V(0,1,.4),V(1,0,0),V(-1,0,0),V(0,0,-1)],[.17,.17,.2,.2,.23,.23,.05],.35)); brazos(M,'qneg','qneg','qosc','qace',1.05); piernas(M,'qneg','qcuo','qosc'); falda(M,s,'qneg','qvin',.62,.15,(-1.,1.,-1.8,1.8,-2.7,2.7),.13,.2); [hombrera(M,n,'qosc','qace',1.,'qace') for n in 'LR']; bufanda(M,s,'qroj'); cara(M,'qpiel','qojr','tinta',ceja=0,glo=True); M.add('head','qroj',Pri((0,.1,.005),(0,.165,.005),.178,.178,8,.95,.39)); [M.add('head','qojr',Box((k*.065,.13,.175),(.03,.012,.01),.002),0,e=.8) for k in (-1,1)]; pelo(M,'qcas','revuelto'); capa(M,s,'qvin',1.05,1.05)
    for c in (arma(M,s,(.84,-.5,.25)),otra(M,s,(.84,-.5,.25))): curva(M,s,'qace',1.,c)
@hum('espadachin_portal',alto=82)
def f(M,s):
    heroe(M,s,hs=1.48,sx=.32,sy=.5,sp=.44,hy=.72,ls=1.2,ab=.2,lx=.14); tronco(M,s,'qneg','qvin','qcel',.98); brazos(M,'qneg','qneg','qosc','qvin'); piernas(M,'qneg','qosc','qvin'); falda(M,s,'qvin',None,.44,.13,(-.9,.9,-1.8,1.8,-2.6,2.6)); hombrera(M,'R','qvin','qcop'); craneo(M,'qneg'); capucha(M,'qosc','qneg','qojc',.1); M.add('head','qojc',Poly([(-.11,.045),(.11,.045),(.09,-.045),(-.09,-.045)],.012,(0,.135,.125),rnd=0),0,e=.65); M.add('head','qcop',Pri((0,.24,.0),(0,.285,-.01),.225,.22,8)); bufanda(M,s,'qvin'); M.light('head',(0,.13,.25),.45,.3*(1+s.gl),TEAL); espada(M,s,'qojc','qneg',1.05,.06,.6)
@hum('cazador_sombra',alto=82)
def f(M,s):
    heroe(M,s,hs=1.48,sx=.31,sy=.5,sp=.5,hy=.7,ls=1.15,ab=.24,lx=.14,two=1); tronco(M,s,'qneg','qmoo','qoro',.95); brazos(M,'qmoo','qneg','qneg','qmor'); piernas(M,'qneg','qneg','qmoo'); falda(M,s,'qmoo',None,.4,.12,(-.9,.9,-1.8,1.8,-2.6,2.6)); craneo(M,'qneg'); [M.add('head','qoja',Box((k*.065,.13,.165),(.036,.015,.014),.002),0,e=.75) for k in (-1,1)]; M.add('head','qcop',[Pri((0,.2,0),(0,.235,0),.33,.32,9),Pri((0,.23,0),(0,.4,-.02),.3,.05,9)]); bufanda(M,s,'qmor')
    for q,c in enumerate((arma(M,s,(.84,-.35,.4)),otra(M,s,(.84,-.35,.4)))): k=M.kw*(1 if q==0 else -1); M.add(c,'qcuo',Pri((0,-.12,0),(0,.42,0),.026,.026,5)); M.add(c,'qace',Poly([(0,.36),(0,.46),(k*.2,.5),(k*.38,.38),(k*.44,.2),(k*.33,.32),(k*.18,.38)],.014,rnd=0))
@hum('arcangel_caido',alto=96)
def f(M,s):
    C('plu','d8ccc0'); C('plr','a03038'); heroe(M,s,hs=1.42,sx=.34,sy=.52,sp=.42,hy=.73,ls=1.2,ab=.18,lx=.15); tronco(M,s,'qoro','qcue','qoro',1.06); brazos(M,'qbro','qpiel','qoro','qroj'); piernas(M,'qbro','qoro','qroj'); falda(M,s,'qoro','qroj',.34,.14); tela(M,s,'qroj','qoro',.42); [hombrera(M,n,'qoro','qroj',1.05) for n in 'LR']; cara(M,'qpiel','qoja','qbla',ceja=1); pelo(M,'qbla','corto')
    for k in (-1,1): ala(M,s,k,(k*.1,.5,-.17),'qplu','qplr',1.4,9,par='torso',base=.35,swp=.35,w=.09,at=-.2,ah=-1.7,am=.25)
    c=vara(M,s,'qroj',.7,1.); M.add(c,'qoro',[Pua((0,.68,0),(0,1.14,0),.1,4,.4,.45),Pua((0,.74,0),(.17,.92,0),.05),Pua((0,.74,0),(-.17,.92,0),.05)])
@hum('serafin_umbrio',alto=100)
def f(M,s):
    C('pls','7850b0'); C('pls2','4a2c80'); monje(M,s,'qmoo','qmor','qoro','qnuc',r1=.34); tela(M,s,'qmor','qoro',.7,.08,'qnuc'); c=M.bone('ha','head',(0,.24,-.15),Rz(-.15*np.sin(s.t))); M.add(c,'qoro',[Tor((0,0,0),.27,.026)]+[Pua((np.cos(a)*.27,np.sin(a)*.27,0),(np.cos(a)*.37,np.sin(a)*.37,0),.035) for a in np.arange(8)*TAU/8]); M.add('torso','qnuc',Dia((0,.42,.2),(.055,.08,.04)),0,e=.7); M.light('torso',(0,.42,.35),.5,.35*(1+s.gl),PUR)
    for k in (-1,1): ala(M,s,k,(k*.1,.54,-.17),'qpls','qpls2',1.4,9,par='torso',base=.55,swp=.3,w=.085,at=.25,ah=-1.2,am=.2); ala(M,s,k,(k*.1,.34,-.17),'qpls','qpls2',1.15,8,par='torso',base=-.35,swp=.35,w=.085,at=-.5,ah=-1.6,am=.2)
@hum('ultimo_portador',alto=136)
def f(M,s):
    C('por','a83c78'); C('poo','4c1838'); monje(M,s,'qneg','qpoo','qpor','qojr',r1=.42); capa(M,s,'qpoo',1.1,1.25,tr='qpor'); [hombrera(M,n,'qosc','qpor',1.15,'qpor') for n in 'LR']; c=M.bone('ha','head',(0,.42,-.2),Rz(.25*np.sin(s.t))); M.add(c,'qpor',[Tor((0,0,0),.42,.05),Tor((0,0,0),.32,.018)]+[Dia((np.cos(a)*.42,np.sin(a)*.42,.02),(.06,.06,.05)) for a in np.arange(6)*TAU/6]); mat('qpnu','c02878 ff60b0 ffd0e8','glow'); M.add('torso','qpnu',Dia((0,.42,.2),(.07,.1,.05)),0,e=.65); M.light('torso',(0,.42,.35),.6,.45*(1+s.gl),(255,80,170))
    for k in (-1,1):   # segundo par de brazos
        a=.5+.9*s.wind+.7*s.hit+.08*s.sn(k); b=M.bone(f'x{k}','torso',(k*.26,.38,-.06),Rz(k*1.1)@Rx(-a*.6)); M.add(b,'qosc',Pri((0,.03,0),(0,-.32,0),.07,.055,6)); d=M.bone(f'y{k}',b,(0,-.32,0),Rz(k*.9)@Rx(-.5)); M.add(d,'qneg',Pri((0,.02,0),(0,-.28,0),.055,.09,6)); M.add(d,'qpor',Pri((0,-.24,0),(0,-.28,0),.095,.095,6)); M.add(d,'qpal',[Bol((0,-.33,0),(.065,.07,.065),5)]); M.add(d,'qpnu',Bol((0,-.46,0),(.05+.04*s.wind,)*3,5),0,e=.7)
