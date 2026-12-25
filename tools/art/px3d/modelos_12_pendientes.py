# Enemigos que en la 8.25 siguen con dibujo sencillo (r133) o imagen estirada (r143). EJEMPLOS para que Sergio elija: aún no están en el juego.
from comun import *
import modelos_07_gente as G
from modelos_02_golems import ojos as ojosg
from modelos_03_bichos import cuerpo,patas,arana,ojitos
from modelos_04_bestias import morro
from modelos_05_alados import vuelo
from modelos_06_mar_plantas import tiburon
def mech(M,b,mt,L,r=.07,**o): M.add(b,mt,[Cap(a,e,r*(q[0] if q else 1),.008) for a,e,*q in L],.02,.01,14,**o)   # mechones de pelo
@modelo('oso',fitdir='left')
def f(M,s):
    mat('osop','180c0e 2c1a18 4a2e24 6c4632 906242 b88a5e dcba8a','fur'); mat('osom','4a3222 86603c b88c58 dcb882 f4dcb0','fur')
    M.bone('b','w',(0,.62+.02*s.br+.03*abs(s.st)*s.wk+.24*s.wind-.03*s.hit,.4*s.hit-.2*s.wind-.12*s.hurt),Rx(-.72*s.wind+.16*s.hit-.18*s.hurt)@Rz(.045*s.st))
    M.add('b','osop',[Ell((0,.0,-.36),(.35,.36,.38)),Ell((0,-.02,.02),(.34,.34,.36)),Ell((0,.1,.3),(.36,.38,.32))],.14,.035,12)
    cuatro(M,s,'osop',.24,.34,-.42,r=.135,rh=.15,alza=1.9,gar='colm',pz=.12,largo=.13,sg=(.5,.85),r2=.115,paso=.15)
    M.bone('hd','b',(0,.16,.62),Rx(.12+.35*s.wind-.05*s.hit)@Ry(.07*s.sn(0))*1.2); M.add('hd','osop',[Ell((0,.05,0),(.25,.225,.22)),Ell((0,-.05,-.04),(.25,.2,.2))],.08,.02,13); a=.25*s.wind+s.hit
    M.add('hd','osom',Cap((0,-.03,.14),(0,-.05,.3),.125,.095),0,.008,13); M.add('hd','tinta',Ell((0,.02,.385),(.06,.042,.035))); M.add('hd','blanco',Ell((-.02,.035,.41),(.016,.012,.01))); j=M.bone('jw','hd',(0,-.1,.1),Rx(.05+.6*a)); M.add(j,'osom',Cap((0,-.02,.03),(0,-.02,.2),.085,.065),0)
    if a>.2: M.add(j,'boca',Cap((0,.04,.04),(0,.03,.19),.06,.045)); [M.add('hd','colm',Cap((x,-.1,.32),(x,-.2,.33),.024,.005)) for x in (-.055,.055)]; [M.add(j,'colm',Cap((x,.02,.2),(x,.1,.21),.02,.005)) for x in (-.045,.045)]
    for k in (-1,1): M.add('hd','osop',Ell((k*.19,.22,-.03),(.085,.09,.05))); M.add('hd','osom',Ell((k*.19,.215,.005),(.05,.055,.035))); M.add('hd','tinta',Cap((k*.06,.135,.2),(k*.15,.15,.16),.022,.016))
    ojos(M,'hd',[(.1,.085,.205,.03,.026)],'oja'); mech(M,'b','osop',[((k*.2,.16-.08*i,.42-.1*i),(k*(.4+.02*i),.06-.12*i,.44-.16*i)) for k in (-1,1) for i in range(3)],.1); mech(M,'b','osop',[((0,.42,.3-.16*i),(0,.54-.03*i,.12-.17*i)) for i in range(4)],.11); M.add('b','osop',Ell((0,.12,-.74),(.09,.09,.08)),0,.03,13); M.add('b','osom',Ell((0,-.1,.55),(.17,.1,.07)),0,.02,13)
@modelo('jabali',fitdir='left')
def f(M,s):
    mat('jabp','180c0e 301c1a 4c3028 6c4836 90684c b89070 dcbe9c','fur'); mat('jabc','100c14 221a24 3a2e38 5a4850 84707a','fur'); mat('hoci','4a2a22 7c4a34 a87850 cca070 ecca9c','skin'); mat('pezu','1a161e 342c36 544858','horn')
    cuad(M,s,.5,.25,.75); M.add('b','jabp',[Ell((0,-.0,-.3),(.26,.27,.32)),Ell((0,.05,.12),(.3,.33,.34))],.13,.03,13)
    for sd in (-1,1): ph=0 if sd>0 else np.pi; pata(M,s,'b','jabp',(sd*.18,-.06,.22),sd*.19,.26,ph,.075,1,'pezu',None,alza=.7,pz=.09,largo=.05,r2=.045); pata(M,s,'b','jabp',(sd*.17,-.05,-.38),sd*.18,-.4,ph+np.pi,.085,-1,'pezu',None,pz=.09,largo=.05,r2=.045)
    M.bone('hd','b',(0,.02,.42),Rx(.22-.3*s.wind+.38*s.hit)@Ry(.05*s.sn(0))*1.2); M.add('hd','jabp',[Ell((0,.04,.0),(.23,.23,.22)),Cap((0,-.01,.08),(0,-.08,.36),.17,.085)],.06,.018,13); M.add('hd','hoci',Cap((0,-.08,.39),(0,-.082,.425),.088,.082)); [M.add('hd','tinta',Ell((x,-.075,.505),(.02,.03,.018))) for x in (-.036,.036)]; M.add('hd','boca',Cap((-.07,-.18,.33),(.07,-.18,.33),.02,.02))
    for k in (-1,1): M.add('hd','colm',chain(lambda t:(k*(.1+.13*np.sin(t*2.4)),-.17+.34*t**1.4,.32+.1*np.sin(t*2.8)),6,.042,.008),.01); M.add('hd','jabp',Poly([(-.075,0),(.075,0),(.02,.24)],.028,(k*.17,.18,-.04),Rz(-k*.55)@Rx(-.25),None,0,0,.02),0,.01,13); M.add('hd','hoci',Poly([(-.035,.02),(.035,.02),(.01,.15)],.012,(k*.175,.185,-.0),Rz(-k*.55)@Rx(-.25),None,0,0,.01)); M.add('hd','tinta',Cap((k*.07,.13,.19),(k*.17,.17,.11),.024,.018))
    ojos(M,'hd',[(.125,.075,.17,.034,.028)],'ojr'); mech(M,'hd','jabc',[((x,.2,-.02),(x*1.5,.42,-.12)) for x in (-.07,0,.07)],.07)
    mech(M,'b','jabc',[((x,.3-.02*i,.34-.13*i),(x*1.4,.56-.045*i,.16-.15*i)) for i in range(6) for x in (-.07,.07)]+[((0,.34-.02*i,.3-.13*i),(0,.64-.05*i,.12-.15*i)) for i in range(6)],.085)
    P=cola(M,'b','jabp',(0,.14,-.6),lambda t:(.1*np.sin(t*5+s.t),.02+.12*np.sin(t*5),-.2*t),7,.035,.02); mech(M,'b','jabc',[(P(1),tuple(V(*P(1))+V(x,-.1,-.08))) for x in (-.03,.03)],.035)
@modelo('tiburon',fitdir='left')
def f(M,s):
    mat('tibn','0c1c2e 17344e 28536f 427a94 68a2b8 9cccd6 d8f0f0','skin'); mat('tibb','6c7c88 a0b2ba d0dcde f0f6f4 ffffff','skin'); mat('cicat','c88a90'); t=tiburon(M,s,'tibn','tibb',.8,'oja')
    M.add('b','cicat',[Cap((.2,.27,.4),(.27,.12,.3),.013,.006),Cap((.14,.32,.32),(.24,.2,.22),.013,.006)]); M.add('b','cicat',Cap((-.22,.2,.1),(-.27,.02,.02),.013,.006))
mat('musg','18301c 2e5228 507a34 7ca048 b0cc70','moss')
@modelo('murcielago')
def f(M,s):
    mat('mup','160c22 2c1a40 4a3064 6c4c8c 9474b4 c4a8dc ece0fa','fur'); mat('mum','2a0f34 4c1c54 763078 a04c98 c878b4 eab0d0','skin'); mat('mug','8a7290 b8a4bc e4d6e6 ffffff','fur'); vuelo(M,s,.85,.55)
    M.add('b','mup',[Ell((0,-.02,0),(.2,.23,.19)),Ell((0,-.2,.0),(.13,.13,.13))],.08,.025,14); M.add('b','mug',Ell((0,.07,.1),(.16,.12,.1)),0,.04,14); M.bone('hd','b',(0,.23,.1),Rx(-.15*s.wind+.25*s.hit)@Ry(.08*s.sn(0))*1.15); M.add('hd','mup',Ell((0,.03,0),(.19,.17,.17)),0,.02,14); M.add('hd','mug',Ell((0,-.03,.12),(.09,.075,.07)),0,.01,14); M.add('hd','mum',[Ell((0,.02,.195),(.035,.03,.025)),Poly([(-.03,0),(.03,0),(0,.075)],.012,(0,.03,.195),Rx(-.2))],.01)
    ojos(M,'hd',[(.085,.055,.14,.038,.042)],'oja'); a=.4*s.wind+s.hit; M.add('hd','boca',Ell((0,-.085-.02*a,.15),(.06,.022+.045*a,.04))); [M.add('hd','colm',Cap((x,-.07,.185),(x,-.155,.19),.02,.004)) for x in (-.04,.04)]
    for k in (-1,1):
        M.add('hd','mup',Poly([(-.09,-.02),(.09,-.02),(.07,.2),(.0,.37),(-.07,.18)],.022,(k*.13,.13,-.03),Rz(-k*.38)@Ry(k*.3),None,0,.0,.015),0,.01,14); M.add('hd','mum',Poly([(-.05,.0),(.05,.0),(.035,.17),(.0,.28),(-.035,.15)],.012,(k*.135,.14,.0),Rz(-k*.38)@Ry(k*.3),None,0,0,.01))
        membrana(M,s,k,(k*.14,.08,-.02),'mum','mup',1.15,base=.48,am=.6,swp=.25); M.add('b','mup',Cap((k*.07,-.26,.02),(k*.08,-.36,.06+.12*s.hit),.035,.024)); [M.add('b','garra',Cap((k*.08+x,-.36,.06+.12*s.hit),(k*.08+x*1.6,-.45,.09+.14*s.hit),.016,.004)) for x in (-.03,0,.03)]
@modelo('arana')
def f(M,s):
    mat('arv','081c18 10332a 1c5240 2f7a58 54a474 8ccc94 d4f0c8','chitin'); mat('arh','0a1412 16281f 2a4632 48704a 7aa06a','fur'); mat('ama','b8a020 ecd840 fff8a0'); arana(M,s,'arv',(.38,.34,.42),.24,.42,.46,1.02,.05,(.22,.19,.21),pata='arh',seam=(0,3.4,.2))
    for i,(z,w_) in enumerate(((-.2,.16),(-.4,.2),(-.6,.14))): M.add('b','ama',[Cap((-w_,.52-.05*i-.03*(i==0),z),(0,.6-.05*i-.03*(i==0),z+.1),.026,.03),Cap((w_,.52-.05*i-.03*(i==0),z),(0,.6-.05*i-.03*(i==0),z+.1),.026,.03)],.01)
    [M.add('b','ama',Tor((k*x,y,z),.055,.02,None,look((k*.4,.2,.1)))) for k in (-1,1) for x,y,z in ()]; ojitos(M,'b',[(.075,.09,.505,.05),(.155,.12,.45,.03),(.04,.17,.48,.024)],'ojr'); [M.add('b','colm',Cap((k*.09,-.15,.55),(k*.055,-.3,.59),.032,.005)) for k in (-1,1)]; M.add('b','musg',[Ell((-.16,.52,-.5),(.13,.05,.12)),Ell((.2,.46,-.24),(.09,.04,.09))],0,.03,14); M.add('b','musg',[Cap((-.2,.5,-.56),(-.3,.62,-.66),.03,.006),Cap((-.14,.54,-.52),(-.14,.7,-.6),.028,.006)])
@modelo('escorpion')
def f(M,s):
    mat('esa','2a160e 4c2c18 764a24 a26f34 c89650 e8c07c fce8b8','chitin'); mat('esb','1e1010 38201a 5a3826 805638 aa7e54','chitin'); mat('agu','3c5a7c 6c94b4 a4c8dc dcf0f8 ffffff','horn'); cuerpo(M,s,.4,.25,.3); h,w=s.hit,s.wind
    patas(M,s,'b','esb',[((.33,-.05,.12),(.58,.22,.2),(.74,-.38,.26)),((.36,-.05,-.03),(.66,.25,-.06),(.86,-.38,-.1)),((.33,-.05,-.18),(.6,.22,-.32),(.74,-.38,-.48))],.06)
    M.add('b','esa',[Ell((0,.05,-.02),(.38,.23,.4)),Ell((0,.0,-.34),(.28,.18,.22))],.05,.012,8,seam=(0,4.8,0)); M.add('b','esa',Ell((0,.05,.32),(.25,.16,.18)),0,.01,9); M.add('b','esb',[Cap((k*.06,-.02,.46),(k*.05,-.13,.54),.045,.02) for k in (-1,1)]); ojitos(M,'b',[(.07,.16,.45,.034),(.16,.12,.41,.022)],'ojr')
    q=np.array([0,.06,-.44]); th=2.6+.12*w; sw=.05*s.sn(0)
    for i in range(7):
        L=.235-.008*i; d=np.array([sw*i*.5,np.sin(th),np.cos(th)]); d=d/ln(d); e=q+d*L*(1+.25*h); M.add('b','esa',Ell(tuple((q+e)/2),(.12-.009*i,L*.62,.12-.009*i),None,look(d)),0,.008,9); M.add('b','esb',Ell(tuple(e),(.085-.006*i,)*3)); q=e; th-=(.4+.02*i)*(1+.22*h*(i<4)-.3*h*(i>3)-.15*w)+.03*s.br
    M.add('b','esa',Ell(tuple(q),(.115,.125,.135))); M.add('b','agu',chain(lambda t:tuple(q+np.array([0,-.32*t-.03,.17*np.sin(t*2.7)+.1*h*t])),6,.075,.006),.02)
    for k in (-1,1):   # pinzas redondas que se abren
        c=M.bone(f'g{k}','b',(k*.62,.0+.32*w,.36+.24*h),Ry(-k*(.15+.55*h))@Rx(.95-.6*w+.3*h)@Rz(k*(-.1+.05*s.br))); M.add('b','esb',[Cap((k*.28,.0,.22),(k*.56,.1+.16*w,.2+.08*h),.06,.06),Cap((k*.56,.1+.16*w,.2+.08*h),(k*.62,.02+.3*w,.34+.22*h),.06,.065)],.01); M.add(c,'esa',Ell((0,.14,0),(.17,.19,.15)),0,.01,8); op=.16+.5*w-.12*h
        for q_,L,ra in ((1,.34,.1),(-1,.29,.08)): M.add(c,'esa',chain(lambda t:(k*q_*(.075+op*.35*t+.07*np.sin(t*2.6)),.24+L*t,.02),6,ra,.012),.03,.006,8); M.add(c,'esb',Cap((k*q_*(.075+op*.3),.24+L*.72,.02),(k*q_*(.075+op*.35),.24+L*1.02,.02),.035,.008))
    M.add('b','esb',[Cap((k*x,.24-.05*i,.12-.17*i),(k*x*1.3,.33-.05*i,.04-.18*i),.035,.006) for k in (-1,1) for i,x in enumerate((.18,.21,.19))])
@modelo('serpiente',fitdir='left')
def f(M,s):
    mat('cob','2a1810 4e301e 7a5230 a67844 cda060 eccb90 fdecc6','scale'); mat('cov','7a5a34 b89458 e4c88c fcecc0','horn'); mat('cor','8a1c1c d03c2c f88050'); w,h=s.wind,s.hit; ph=.35*s.sn(0)+(s.t if s.a=='walk' else 0)
    M.add('w','cob',chain(lambda t:((.4-.1*t)*np.cos(t*TAU+2.2+.12*np.sin(ph)),.12+.02*np.sin(t*9+ph),-.12+(.36-.08*t)*np.sin(t*TAU+2.2)),18,.125,.14),.01,.008,11); M.add('w','cob',chain(lambda t:((.24)*np.cos(t*4.6+2.),.31,-.12+.2*np.sin(t*4.6+2.)),12,.125,.125),.01,.008,11)
    T=lambda t:(-.32-.38*t,.1+.0*t+.34*t*t+.03*s.sn(t*4,2)*t,-.3-.16*t); M.add('w','cob',chain(T,7,.1,.035),.01,.008,11); M.add('w','cov',[Ell(T(.8+.1*i),(.05-.008*i,)*3) for i in range(4)])
    nk=lambda t:V(.05*np.sin(t*3+ph)*(1-h),.34+.72*np.sin(t*1.45)*(1+.08*w-.34*h),-.04-.18*np.sin(t*3.1)-.2*w*t+(.18+.78*h)*t**1.6); M.add('w','cob',chain(lambda t:tuple(nk(t)),10,.14,.095),.02,.008,11); M.add('w','cov',[Ell(tuple(nk(t)+V(0,-.02,.085)),(.085,.04,.05)) for t in np.linspace(.1,.95,8)])
    P=nk(.66); c=M.bone('ho','w',tuple(P),Rx(-.05-.2*w+.75*h)); q=1+.12*w+.04*s.sn(0); M.add(c,'cob',[Ell((k*.17*q,-.02,-.03),(.2*q,.33,.05),None,Rz(-k*.22)) for k in (-1,1)],.04,.008,11); M.add(c,'cov',[Box((0,-.18+.085*i,.05),(.095-.006*i,.022,.03),.01) for i in range(4)]); [M.add(c,'cor',Tor((k*.19*q,.05,-.075),.062,.02,None,I3)) for k in (-1,1)]; [M.add(c,'cor',Cap((k*.3*q,.14,.02),(k*.24*q,-.2,.02),.022,.01)) for k in (-1,1)]
    P=nk(1.); M.bone('hd','w',tuple(P+V(0,.09,.07)),Rx(.12-.2*w+.1*h)@Ry(.07*s.sn(0))*1.02); morro(M,'hd','cob',.2,(.15,.1),-.01,.06,.12+.6*w+1.2*h,'tinta',dien='colm',cr=(.17,.135,.18)); ojos(M,'hd',[(.12,.055,.12,.042,.034)],'oja'); [M.add('hd','tinta',Ell((k*.135,.055,.145),(.01,.028,.018))) for k in (-1,1)]
    if s.i%2==0 or h: M.add('hd','cor',[Cap((0,-.09,.24),(0,-.1,.42),.014,.012),Cap((0,-.1,.42),(.04,-.09,.49),.01,.005),Cap((0,-.1,.42),(-.04,-.09,.49),.01,.005)])
@modelo('yeti')
def f(M,s):
    mat('yep','3a3450 645c7c 988fa8 c8bfca e8e2e4 faf6f2 ffffff','fur'); mat('yes','241e38 443c5c 6e6684 9c94aa','fur'); mat('yea','10284a 1c4a7c 3274a8 58a0cc 94ccec d8f2ff','skin'); T=dict(w=1.18,hy=.62,hz=.33,hip=.38,arm=1.05,sx=.5,fs=1.3,hs=1.22,ls=.92,sp=.4); golem(M,s,T)
    def pelaje(b,L,r=.12): [M.add(b,'yep',Cap(a,e,r*.95,.01),0,.03,13) for a,e,*q in L]   # cada mechón por separado: su borde hace sombra
    M.add('torso','yep',[Ell((0,.52,-.1),(.5,.38,.4)),Ell((0,.2,.0),(.42,.3,.36))],.14,.05,11); M.add('root','yep',Ell((0,-.02,0),(.38,.22,.3)),0,.05,11)
    pelaje('torso',[((x,.78-.25*abs(x),-.16-.12*j),(x*1.5,1.02-.36*abs(x)-.1*j,-.42-.22*j)) for j in range(3) for x in (-.34,-.12,.12,.34)]+[((x,.42-.2*j,.3-.02*j),(x*1.12,.12-.2*j,.44-.03*j),.95) for j in range(3) for x in np.array((-.27,-.09,.09,.27))+.05*(j%2)]+[((k*.4,.4-.2*j,-.05),(k*.58,.12-.2*j,-.02)) for k in (-1,1) for j in range(3)]+[((x,.5-.22*j,-.44),(x*1.2,.2-.22*j,-.6)) for j in range(3) for x in (-.28,-.09,.09,.28)])
    for n,k in (('L',-1),('R',1)):
        M.add('sh'+n,'yep',Ell((k*.02,.0,-.02),(.29,.29,.3)),0,.05,11); pelaje('sh'+n,[((k*.08,.2-.1*j,z),(k*(.3+.07*j),.26-.26*j,z*1.6-.03)) for j in range(3) for z in (-.16,0,.16)],.12); M.add('up'+n,'yep',Cap((0,-.02,0),(0,-.38,0),.2,.18),0,.045,12); pelaje('up'+n,[((k*.08,-.05-.14*i,z),(k*.26,-.32-.14*i,z*1.5)) for i in range(2) for z in (-.13,.02,.15)],.1)
        M.add('fo'+n,'yep',Cap((0,.02,0),(0,-.3,.0),.17,.17),0,.04,12); pelaje('fo'+n,[((np.sin(a)*.1,-.0-.13*i,np.cos(a)*.1),(np.sin(a)*.25,-.26-.13*i,np.cos(a)*.25)) for i in range(2) for a in np.arange(6)*TAU/6+.5*i],.085); M.add('ha'+n,'yea',Ell((0,-.06,.02),(.14,.12,.13)),0,.006,12); dedos(M,'ha'+n,'yea',k,1.08,'garra')
        M.add('th'+n,'yep',Cap((0,0,0),(0,-.24,0),.23,.2),0,.045,12); M.add('sn'+n,'yep',Cap((0,.02,0),(0,-.2,0),.19,.17),0,.045,12); pelaje('sn'+n,[((np.sin(a)*.12,.1,np.cos(a)*.12),(np.sin(a)*.25,-.2,np.cos(a)*.25)) for a in np.arange(6)*TAU/6],.1); M.add('sn'+n,'yea',Ell((0,-.31,.1),(.17,.075,.22))); [M.add('sn'+n,'garra',Cap((x,-.32,.27),(x*1.1,-.355,.36),.036,.008)) for x in (-.09,0,.09)]
    a=.3*s.wind+s.hit; M.add('head','yep',[Ell((0,.12,-.06),(.27,.25,.23)),Ell((0,-.06,-.05),(.29,.22,.22))],.08,.035,13); M.add('head','yea',[Ell((0,.08,.1),(.18,.135,.12)),Ell((0,-.03,.15),(.135,.095,.11)),Cap((-.13,.14,.18),(.13,.14,.18),.042,.042)],.03); M.add('head','tinta',[Ell((k*.075,.082,.195),(.05,.034,.025)) for k in (-1,1)]); ojos(M,'head',[(.075,.08,.22,.032,.022)],'ojg'); M.add('head','tinta',[Ell((x,.025,.255),(.016,.013,.015)) for x in (-.028,.028)]); M.add('head','boca',Ell((0,-.06-.02*a,.22),(.09,.026+.045*a,.045))); [M.add('head','colm',Cap((x,-.085-.05*a,.245),(x*1.1,.005-.02*a,.265),.023,.005)) for x in (-.075,.075)]; [M.add('head','colm',Cap((x,-.03,.25),(x,-.08,.26),.015,.004)) for x in (-.03,.03)]
    [M.add('head','yea',Cap((k*.24,.12,-.02),(k*.36,.2,-.04),.06,.02)) for k in (-1,1)]; G.cuernos(M,'head','yea',.15,.22,-.02,.2,1.,.05); pelaje('head',[((x,-.12,.12),(x*1.1,-.4+.55*abs(x),.24)) for x in (-.18,-.09,0,.09,.18)]+[((x,.28,.04),(x*1.9,.5-.4*abs(x),-.08)) for x in (-.12,-.04,.04,.12)]+[((k*.2,.04-.12*i,.02),(k*.4,-.14-.13*i,.04)) for k in (-1,1) for i in range(2)],.08)
@modelo('ciervo',fitdir='left')
def f(M,s):
    mat('cie','160c38 2a1e58 44367c 645098 8c78bc bcaade eae0fc','fur'); mat('cim','4a3a94 7862c4 a892ea d4c6fc f6f0ff','fur'); mat('asta','4a1c7c 7c3cb4 b474e0 e0b4fa fbeaff ffffff','crys'); mat('estr','c0b0ff f0e8ff ffffff','glow'); mat('ciz','8a86a8 b8b4d0 e0dcf0 ffffff','horn'); mat('cel','1c50b8 3c8cf0 8cd0ff e0f8ff','fur')
    cuad(M,s,.68,.42,.5); M.add('b','cie',[Ell((0,.0,-.32),(.26,.28,.33)),Ell((0,-.02,0),(.25,.25,.3)),Ell((0,.06,.26),(.29,.34,.3))],.12,.018,12,spots=('estr',9,.13,.5))
    for sd in (-1,1):
        ph=0 if sd>0 else np.pi; pata(M,s,'b','cie',(sd*.17,-.08,.26),sd*.17,.3,ph,.085,1,'ciz',None,alza=1.2*(1 if sd>0 else .5),pz=.11,largo=.06,r2=.05,paso=.2); pata(M,s,'b','cie',(sd*.17,-.04,-.4),sd*.18,-.44,ph+np.pi,.1,-1,'ciz',None,pz=.11,largo=.06,r2=.05,paso=.2)
    H_=V(0,.62-.28*s.hit+.04*s.wind,.52+.2*s.hit-.12*s.wind); M.add('b','cie',Cap((0,.14,.28),tuple(H_),.22,.12),0,.012,12); D=H_-V(0,.14,.28)
    M.add('b','cim',[Cry(tuple(V(x,.14,.36)+D*u),tuple(V(x*1.7,-.16,.5-.0*abs(x))+D*u*.85),.105,m=.35,n=5) for u in (1.,.75,.5,.22,-.05) for x in (-.15,-.05,.05,.15)]+[Cry(tuple(V(k*.14,.14,.2)+D*u),tuple(V(k*.36,-.14,.2)+D*u*.85),.12,m=.35,n=5) for k in (-1,1) for u in (.9,.6,.3,.0)]+[Cry(tuple(V(0,.24,.2)+D*u),tuple(V(0,.24,-.1)+D*u*.9),.11,m=.35,n=5) for u in (.95,.65,.35,.05)],0,.014,13)
    M.bone('hd','b',tuple(H_+V(0,.06,.03)),Rx(.2-.3*s.wind+.75*s.hit)@Ry(.06*s.sn(0))*1.3); M.add('hd','cie',[Ell((0,.03,.0),(.12,.12,.14)),Cap((0,.0,.08),(0,-.06,.28),.085,.055)],.04,.006,12); M.add('hd','cim',[Cap((0,-.05,.25),(0,-.07,.3),.06,.052),Cap((0,.1,.09),(0,.015,.26),.035,.025)]); M.add('hd','tinta',Ell((0,-.045,.355),(.035,.024,.02))); ojos(M,'hd',[(.095,.05,.08,.03,.03)],'estr'); [M.add('hd','cie',Ell((k*.2,.08,-.05),(.11,.045,.03),None,Rz(k*.25))) for k in (-1,1)]; M.add('hd','estr',Dia((0,.1,.135),(.026,.045,.02)),0,e=.75)
    for k in (-1,1):
        A=lambda t:V(k*(.06+.46*np.sin(t*1.75)),.13+.6*t**1.1,-.05-.16*np.sin(t*2.6)); M.add('hd','asta',chain(lambda t:tuple(A(t)),8,.05,.024),.01)
        for t,d in ((.14,(-.0,.2,.2)),(.32,(.22,.1,.12)),(.48,(-.12,.28,.06)),(.64,(.22,.12,-.02)),(.82,(-.14,.24,.02)),(.95,(.14,.16,0))): o=A(t); M.add('hd','asta',Cap(tuple(o),tuple(o+V(k*d[0],d[1],d[2])),.036,.01))
        M.light('hd',tuple(A(.7)),.45,.2+.4*s.gl,PUR)
    M.add('b','cel',[Cry((x,.16,-.54),(x*2.4+.05*s.sn(0),-.32+.8*abs(x),-.76-.04*s.sn(1)),.1,m=.4,n=5) for x in (-.09,0,.09)]+[Cry((0,.2,-.5),(.03*s.sn(0),-.04,-.86),.11,m=.4,n=5)],0,.012,13)
@modelo('lagarto')
def f(M,s):
    T=G.cuerpo(M,s,dict(w=1.02,sx=.46,hs=1.2,hy=.76,hz=.1,hip=.5,sp=.42)); mat('lagg','14220e 28401a 456428 6c8c3a 9ab858 ccdc90 f2f6cc','scale'); mat('lagp','7a6a3a b8a864 e4d8a0 faf4d0','scale'); mat('cta','2c120e 54241a 80402a ac643e d49462','skin'); mat('faj','5c0c14 98202a d04438 f47c5c','cloth')
    M.add('torso','lagg',[Ell((0,.54,-.02),(.36,.28,.26)),Ell((0,.26,.0),(.26,.24,.22))],.1,.012,10); M.add('torso','lagp',Ell((0,.36,.09),(.2,.32,.17)),0,.006,12); M.add('torso','cta',[Cap((-.3,.72,.08),(.18,.22,.24),.05,.045),Cap((.3,.72,.08),(-.18,.22,.24),.05,.045)],.01); M.add('torso','oro',Tor((0,.46,.27),.075,.024)); M.add('torso','turq',Ell((0,.46,.28),(.05,.05,.03))); M.add('torso','cta',Tor((0,.12,0),.24,.055,None,Rx(np.pi/2))); M.add('torso','oro',Box((0,.12,.26),(.06,.055,.025),.012)); M.add('root','lagg',Ell((0,0,0),(.25,.17,.2)))
    G.tiras(M,'cta',s,(0,0,0),6,.24,.27,'oro'); c=M.bone('fa','root',(0,.04,.25),Rx(-.2-.3*abs(s.st))); M.add(c,'faj',Poly([(-.09,.04),(.09,.04),(.11,-.4),(0,-.46),(-.11,-.4)],.022,rnd=.01),0,.006,8)
    for n,k in (('L',-1),('R',1)):
        M.add('up'+n,'lagg',Cap((0,.02,0),(0,-.33,0),.125,.1),0,.01,10); M.add('sh'+n,'cta',Ell((k*.04,.03,0),(.19,.14,.18)),0,.006,9); M.add('sh'+n,'oro',Tor((k*.05,-.03,0),.175,.02,None,Rx(np.pi/2)@Ry(k*.3))); M.add('fo'+n,'lagg',Cap((0,0,0),(0,-.3,0),.1,.09),0,.01,10); M.add('fo'+n,'cta',Cone((0,-.27,0),(0,-.08,0),.115,.115)); M.add('fo'+n,'oro',[Tor((0,y,0),.115,.016,None,Rx(np.pi/2)) for y in (-.27,-.08)]); G.mano(M,'ha'+n,'lagg',k,1.1)
        M.add('th'+n,'lagg',Cap((0,.02,0),(0,-.24,0),.15,.12),0,.01,10); M.add('sn'+n,'lagg',[Cap((0,0,0),(0,-.26,0),.11,.09),Ell((0,-.3,.09),(.125,.07,.2))],.04,.008,10); M.add('sn'+n,'cta',Tor((0,-.16,0),.108,.025,None,Rx(np.pi/2))); [M.add('sn'+n,'colm',Cap((x,-.31,.25),(x*1.15,-.355,.36),.034,.006)) for x in (-.075,0,.075)]
    G.botas(M,s); cola(M,'root','lagg',(0,-.06,-.14),lambda t:(.35*np.sin(t*2.4)*(1+.3*s.sn(0)),-.36*np.sin(min(1,t*1.4)*1.57)+.12*t*t,-.95*t),10,.15,.025); [M.add('root','lagp',Cry((.35*np.sin(t*2.4)*(1+.3*s.sn(0)),.04-.36*np.sin(min(1,t*1.4)*1.57)+.12*t*t,-.14-.95*t),(.35*np.sin(t*2.4)*(1+.3*s.sn(0)),.2-.36*np.sin(min(1,t*1.4)*1.57)+.12*t*t,-.26-.95*t),.05)) for t in (.1,.3,.5,.7)]
    a=.3*s.wind+s.hit; morro(M,'head','lagg',.3,(.15,.105),.02,.06,.1+a,'tinta',dien='colm',cr=(.2,.18,.2),cc=(0,.08,-.02)); [M.add('head','lagg',Cap((k*.07,.19,.16),(k*.17,.17,.0),.045,.04)) for k in (-1,1)]; ojos(M,'head',[(.135,.125,.12,.04,.03)],'ojr'); [M.add('head','tinta',Ell((k*.155,.125,.14),(.01,.026,.016))) for k in (-1,1)]
    M.add('head','lagg',[Cry((0,.2-.06*i,.02-.09*i),(0,.36-.07*i,-.12-.12*i),.055) for i in range(4)]+[Cry((k*.14,.14-.08*i,-.06),(k*.27,.18-.12*i,-.24),.045) for k in (-1,1) for i in range(2)])
    w,h=min(1,s.wind),min(1,s.hit); q=max(w,h); d=V(.06,1,.1)*(1-q)+V(.05,.45,.9)*w*(1-h)+V(-.05,-.05,1)*h; R=M.B['haR'][0]; R=R/ln(R[:,0]); l=M.bone('lz','haR',(0,-.06,.04),R.T@look(d/ln(d),(0,0,1))); M.add(l,'madera',Cap((0,-.62,0),(0,.72,0),.032,.032),0,.006,14); M.add(l,'cta',[Cap((0,.52,0),(0,.68,0),.045,.045)]); M.add(l,'acero',Poly([(-.045,.7),(-.125,.84),(0,1.14),(.125,.84),(.045,.7)],.022,rnd=.006,bev=.08)); M.add(l,'faj',[Cap((k*.03,.62,.02),(k*.1,.44+.03*s.sn(k),.04),.024,.008) for k in (-1,1)])
    e=M.bone('es','foL',(-.12,-.2,.08),Ry(-.35-.3*s.wind)); M.add(e,'cta',Ell((0,0,.05),(.31,.31,.06)),0,.008,9); M.add(e,'oro',[Tor((0,0,.06),.3,.032)]+[Cap((np.cos(u)*.12,np.sin(u)*.12,.115),(np.cos(u)*.24,np.sin(u)*.24,.085),.026,.008) for u in np.arange(8)*TAU/8]); M.add(e,'oro',Ell((0,0,.1),(.09,.09,.05))); M.add(e,'turq',Ell((0,0,.14),(.045,.045,.025)))
mat('turq','1a98a8 5ce0dc d0fff8','crys')
