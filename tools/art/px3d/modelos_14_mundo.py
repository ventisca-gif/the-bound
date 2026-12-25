# Tanda 2: enemigos comunes del mundo (praderas, nieve, volcán, sabana, selva, cristal y vacío). Todos en Esculpido.
from comun import *
import modelos_07_gente as G
from modelos_02_golems import ojos as ojosg
from modelos_03_bichos import cuerpo,patas,arana,ojitos,pinza
from modelos_04_bestias import morro
from modelos_05_alados import vuelo
from modelos_08_magia import fuego
from modelos_12_pendientes import mech
mat('ff2','6a0c08 b42a0c f0600c ff9c20 ffd85a fffbd0','glow'); mat('brasa','8a1c08 d8420c ff7a12 ffb52a ffe878 fffde0','glow')
def flota(M,s,h,z=.5,in_=.3): return M.bone('b','w',(0,h+.05*s.sn(0)+.1*s.wind,z*s.hit-.14*s.wind-.1*s.hurt),Rx(-.22*s.wind+in_*s.hit-.2*s.hurt)@Rz(.04*s.sn(0)))
@modelo('cangrejo')
def f(M,s):
    mat('ca1','3a0c1c 701c28 a83430 dc5a40 f48a62 ffba90 ffe6c8','chitin'); mat('ca2','7a3a2c b87a58 e4b48c f8dcbc fff6e4','chitin'); mat('perc','4a4450 7c7480 aca4a8 dcd6d0 fffaf0','stone'); mat('anem','7a1c5c b83c84 e874ac ffb0d0 ffe4f0','wet'); cuerpo(M,s,.4,.2,.3)
    patas(M,s,'b','ca1',[((.36,-.06,.2),(.62,.1,.3),(.72,-.38,.4)),((.38,-.06,.0),(.7,.13,.0),(.82,-.38,.0)),((.34,-.06,-.18),(.62,.1,-.3),(.72,-.38,-.4))],.065)
    M.add('b','ca1',[Ell((0,.1,-.04),(.5,.25,.38)),Ell((0,.02,.1),(.4,.2,.3))],.06,.014,8,spots=('ca2',7,.2,.45)); M.add('b','ca2',Ell((0,-.06,.1),(.36,.17,.3)),0,.008,9); M.add('b','boca',Ell((0,-.04,.385),(.09,.045,.03))); [M.add('b','ca2',Cap((k*.05,-.0,.41),(k*.07,-.13,.41),.034,.018)) for k in (-1,1)]
    M.add('b','ca1',[Cry((k*x,y,z),(k*(x+.13),y+.05,z*1.15),.05,m=.3) for k in (-1,1) for x,y,z in ((.42,.14,.1),(.45,.12,-.08),(.38,.12,-.24))])
    for k in (-1,1): M.add('b','ca1',Cap((k*.13,.2,.26),(k*.16+.02*s.sn(0),.42,.32),.036,.05)); M.add('b','blanco',Ell((k*.16+.02*s.sn(0),.46,.34),(.085,.09,.08))); M.add('b','tinta',Ell((k*.155+.02*s.sn(0),.455,.4),(.045,.058,.035))); M.add('b','blanco',Ell((k*.155-.02+.02*s.sn(0),.485,.43),(.018,.02,.012)))
    pinza(M,s,-1,'ca1','ca1',1.3); pinza(M,s,1,'ca1','ca2',.78)   # una pinza enorme y otra chica
    for x,y,z,r in ((-.24,.27,-.12,.09),(-.12,.31,-.24,.065),(-.33,.2,-.24,.06)): M.add('b','perc',Cone((x,y-.02,z),(x*1.08,y+r*1.1,z),r,r*.55)); M.add('b','tinta',Ell((x*1.08,y+r*1.08,z),(r*.45,.02,r*.45)))
    M.add('b','anem',Cap((.2,.26,-.12),(.21,.4,-.13),.1,.09),0,.01,9); [M.add('b','anem',chain(lambda t:(.21+np.sin(a)*(.06+.13*t+.03*np.sin(s.t+i)),.41+.16*np.sin(t*2),-.13+np.cos(a)*(.06+.13*t)),4,.033,.022),.01) for i,a in enumerate(np.arange(8)*TAU/8)]
def lobo(M,s,mt,cl,oj,gar,h=.6,flaco=1.,ab=0.,oreja='boca'):   # lobo delgado: lomo, cuello con melena, cabeza larga y cola
    cuad(M,s,h,.36,.55); M.add('b',mt,[Ell((0,.02,-.32),(.2*flaco,.22,.28)),Ell((0,-.0,-.04),(.19*flaco,.2,.3)),Ell((0,.02,.24),(.24*flaco,.29,.26))],.1,.03,13); cuatro(M,s,mt,.16,.28,-.42,r=.08,rh=.1,alza=1.1,gar=gar,pz=.085,largo=.1,r2=.05,paso=.19)
    M.add('b',mt,Cap((0,.12,.32),(0,.3,.52),.21,.15),0,.03,13); M.bone('hd','b',(0,.34,.6),Rx(.08-.2*s.wind+.12*s.hit)@Ry(.07*s.sn(0))*1.16); a=s.wind+.8*s.hit+ab; j=morro(M,'hd',mt,.23,(.125,.075),-.03,.09,a,dien='colm',cr=(.17,.155,.17)); M.add('hd',cl,Cap((0,-.075,.12),(0,-.1,.32),.085,.052)); ojos(M,'hd',[(.092,.06,.15,.044,.03)],oj,.7)
    for k in (-1,1): M.add('hd',mt,Poly([(-.065,-.02),(.065,-.02),(.012,.24)],.025,(k*.1,.12,-.04),Rz(-k*.28)@Rx(-.15),None,0,0,.012),0,.012,13); M.add('hd',oreja,Poly([(-.032,.01),(.032,.01),(.006,.15)],.01,(k*.1,.125,-.01),Rz(-k*.28)@Rx(-.15),None,0,0,.008)); M.add('hd','tinta',Cap((k*.04,.105,.165),(k*.14,.125,.1),.026,.018))
    return j
@modelo('lobosombra',fitdir='left')
def f(M,s):
    mat('ls1','08060e 151022 281c3e 40305e 604a86 8a70b0 b8a2d8','fur'); mat('ls2','1a1030 3a2268 6438a4 9660dc c89cf8 ecd8ff','fur'); mat('oj2','7a20d0 d070ff ffd8ff ffffff','glow'); lobo(M,s,'ls1','ls1','oj2','colm',.62,oreja='ls2')
    hu=lambda p,e,r,mt='ls2',i=0: M.add('b',mt,chain(lambda t:tuple(V(*p)+(V(*e)-V(*p))*t+V(.05*np.sin(t*5+s.t+i)*t,.07*np.sin(t*4+s.t+i*2)*t,0)),5,r,.01),.01,.02,12)   # jirones de sombra
    for i,z in enumerate((.42,.24,.06,-.12,-.3)): hu((0,.24-.02*i,z),(0,.56-.05*i,z-.34),.11,'ls2' if i%2 else 'ls1',i); [hu((k*.16,.16-.02*i,z),(k*.3,.34-.05*i,z-.3),.085,'ls1' if i%2 else 'ls2',i+k) for k in (-1,1)]
    [hu((k*.14,.32,.5),(k*.3,.2-.1*i,.34),.075,'ls2',i) for k in (-1,1) for i in range(2)]; [hu((0,.06,-.56),(x+.16*s.sn(0),.12+y,-1.12),.12,m,i) for i,(x,y,m) in enumerate(((0,.16,'ls1'),(.07,.0,'ls2'),(-.07,-.1,'ls1')))]
    M.add('hd','ls2',[Cap((0,.15,-.02-.06*i),(0,.26-.05*i,-.2-.08*i),.05,.008) for i in range(3)]); M.light('hd',(0,.08,.3),.35,.35*(1+s.gl),PUR)
@modelo('lobohielo',fitdir='left')
def f(M,s):
    mat('lh1','44587c 7088aa a4bcd2 cfe0ea eef6f8 ffffff ffffff','fur'); mat('lh2','24406c 3a6494 5c90bc 90bcd8 c8e4f0','fur'); mat('hie','2468a4 58a8dc a0dcf8 e0f8ff ffffff','crys'); mat('ojh','08305c 0c5cb0 1c94f0 70d0ff','glow'); lobo(M,s,'lh1','lh1','ojh','hie',.6,1.05,oreja='lh2')
    mech(M,'b','lh2',[((0,.24-.015*i,.36-.14*i),(0,.4-.03*i,.18-.16*i)) for i in range(6)]+[((k*.09,.22-.015*i,.32-.14*i),(k*.15,.34-.03*i,.14-.16*i)) for k in (-1,1) for i in range(6)],.085)
    mech(M,'b','lh1',[((k*.17,.3-.12*i,.46-.04*i),(k*.33,.16-.16*i,.4-.1*i)) for k in (-1,1) for i in range(4)]+[((x,.12-.1*i,.5),(x*1.2,-.12-.1*i,.6-.03*i)) for x in (-.09,0,.09) for i in range(3)],.1)
    P=cola(M,'b','lh1',(0,.08,-.56),lambda t:(.14*s.sn(0)*t,.08*np.sin(t*3),-.5*t),6,.09,.13); mech(M,'b','lh2',[(P(.9),tuple(V(*P(1))+V(x,y,-.26))) for x,y in ((0,.06),(.07,-.05),(-.07,-.05))],.1)
    [M.add('b','hie',Cry((x,-.16,z),(x*1.1,-.36-.05*(i%2),z),.035)) for i,(x,z) in enumerate(((-.08,.2),(.08,.16),(-.07,.02),(.08,-.04),(0,.1)))]; [M.add('hd','hie',Cry((x,-.14,z),(x,-.3,z+.02),.026)) for x,z in ((-.045,.2),(.045,.2),(0,.27))]; [M.add('hd','lh1',Cap((k*.12,-.02,.04),(k*.25,-.14,-.03),.07,.01),0,.02,13) for k in (-1,1)]; M.add('hd','hie',Dia((0,.13,.13),(.03,.05,.025)))
@modelo('hiena',fitdir='left')
def f(M,s):
    mat('hi1','2a1610 50301e 7c5232 a87a4c cca474 e8cca0 faf0d4','fur'); mat('hi2','100a0c 221618 3a2826 5a4238 8a6c58','fur'); cuad(M,s,.58,.3,.5); M.add('b','hi1',[Ell((0,-.08,-.34),(.2,.21,.25)),Ell((0,-.02,-.06),(.21,.22,.3)),Ell((0,.08,.22),(.25,.32,.27))],.1,.022,13,spots=('hi2',11,.26,.5))
    for sd in (-1,1): ph=0 if sd>0 else np.pi; pata(M,s,'b','hi1',(sd*.17,-.02,.28),sd*.18,.32,ph,.085,-1,'hi2','colm',alza=1.1*(1 if sd>0 else .6),pz=.08,largo=.1,r2=.05,paso=.18); pata(M,s,'b','hi1',(sd*.16,-.12,-.4),sd*.17,-.44,ph+np.pi,.09,1,'hi2','colm',pz=.08,largo=.1,r2=.05,paso=.18)
    M.add('b','hi1',Cap((0,.2,.3),(0,.36,.52),.19,.14),0,.02,13); mech(M,'b','hi2',[((x,.32-.05*i+.0,.5-.15*i),(x*1.4,.58-.075*i,.34-.17*i)) for i in range(6) for x in (-.05,.05)],.075)
    M.bone('hd','b',(0,.42,.6),Rx(.12-.3*s.wind+.15*s.hit)@Ry(.07*s.sn(0))*1.22); a=.35+.6*s.wind+.8*s.hit; j=morro(M,'hd','hi1',.17,(.14,.1),-.03,.09,a,dien='colm',cr=(.185,.165,.175)); M.add('hd','hi2',[Cap((0,-.02,.2),(0,-.05,.31),.095,.08),Ell((0,.075,.12),(.05,.06,.07))],.02,.008,13); M.add(j,'hi2',Cap((0,-.03,.06),(0,-.03,.17),.08,.06)); M.add(j,'anlen',Cap((0,.03,.06),(0,.045,.2),.045,.035))
    [M.add('hd','colm',Cap((x,-.085,.29-.2*abs(x)),(x,-.14,.295-.2*abs(x)),.017,.006)) for x in (-.09,-.03,.03,.09)]; ojos(M,'hd',[(.1,.06,.145,.046,.038)],'oja'); [M.add('hd','hi2',Cap((k*.04,.11,.16),(k*.15,.12,.09),.024,.016)) for k in (-1,1)]; [M.add('hd','tinta',Ell((k*.1,.06,.175),(.014,.022,.012))) for k in (-1,1)]
    for k in (-1,1): M.add('hd','hi2',Ell((k*.16,.18,-.04),(.085,.105,.035),None,Rz(-k*.4)),0,.012,13); M.add('hd','hi1',Ell((k*.16,.18,-.015),(.05,.07,.025),None,Rz(-k*.4)))
    P=cola(M,'b','hi1',(0,-.02,-.56),lambda t:(.08*s.sn(0)*t,-.16*t,-.18*t),5,.045,.035); mech(M,'b','hi2',[(P(1),tuple(V(*P(1))+V(x,-.17,-.12))) for x in (-.05,0,.05)],.055)
mat('anlen','8a2c3c c85060 f08890','wet')
@modelo('jaguar',fitdir='left')
def f(M,s):
    mat('ja1','3e1c10 74401a a86a24 d89a38 f0c060 fce09c fff6d4','fur'); mat('ja2','8a6c4c c8a884 ecd8b8 fff8e4','fur'); mat('ja3','160c0a 2c1a12 4a2c1c','fur'); cuad(M,s,.5,.4,.65); M.add('b','ja1',[Ell((0,.02,-.32),(.22,.23,.29)),Ell((0,-.02,-.02),(.2,.19,.32)),Ell((0,.03,.28),(.25,.26,.28))],.12,.012,9); M.add('b','ja2',Ell((0,-.09,.05),(.15,.13,.42)),0,.012,9)
    cuatro(M,s,'ja1',.18,.32,-.42,r=.1,rh=.12,alza=1.3,gar='colm',pz=.1,largo=.12,r2=.07,paso=.19); g=np.random.RandomState(7)   # rosetas: aros abiertos de manchas
    for k in (-1,1):
        for z,y in ((.42,.1),(.28,-.02),(.25,.18),(.08,.08),(-.08,-.02),(-.12,.13),(-.3,.0),(-.3,.18),(-.48,.08)):
            rx=.25 if z>.1 else .21; n=V(k*np.sqrt(max(0,1-((y-.02)/.27)**2)),(y-.02)/.27*.9,0); c=V(n[0]*rx,y,z); M.add('b','ja3',[Ell(tuple(c+V(0,.055*np.sin(a),.055*np.cos(a))),(.03,.024,.024)) for a in np.arange(5)*TAU/5+g.rand()*2])
    M.add('b','ja3',[Ell((0,.255-.03*abs(z),z),(.035,.02,.045)) for z in (.32,.2,.08,-.04,-.16,-.28,-.4)])
    M.bone('hd','b',(0,.17,.58),Rx(.05-.25*s.wind+.2*s.hit)@Ry(.06*s.sn(0))*1.22); morro(M,'hd','ja1',.1,(.13,.105),-.03,.1,s.wind+s.hit,'hoci2',dien='colm',cr=(.2,.18,.19)); M.add('hd','ja2',[Ell((k*.05,-.055,.2),(.068,.055,.055)) for k in (-1,1)]+[Ell((0,-.12,.12),(.1,.05,.1))]); ojos(M,'hd',[(.09,.05,.165,.042,.03)],'ojverde')
    for k in (-1,1): M.add('hd','ja1',Ell((k*.15,.17,-.03),(.07,.075,.04)),0,.01,9); M.add('hd','ja3',Ell((k*.15,.17,-.0),(.04,.045,.025))); M.add('hd','tinta',[Ell((k*.09,.05,.196),(.011,.024,.01)),Cap((k*.05,.095,.185),(k*.14,.1,.14),.016,.012)]); M.add('hd','ja3',[Ell((k*x,y,z),(.02,.016,.018)) for x,y,z in ((.04,.17,.14),(.09,.155,.13),(.035,.21,.06),(.17,.0,.1),(.185,.05,.04))])
    P=cola(M,'b','ja1',(0,.1,-.58),lambda t:(.2*np.sin(t*3+s.t)*t,-.16*np.sin(t*3)+.34*t*t,-.58*np.sin(t*1.6)),9,.065,.05); M.add('b','ja3',[Ell(P(t),(.068,.068,.03),None,look((0,.2,-1))) for t in (.3,.5,.7)]+[Ell(P(1),(.065,.07,.07))])
mat('hoci2','8a3c40 c87070 eca4a0','wet')
def murci(M,s,p1,p2,m1,L=1.15,ore=.37,oj='ojr',nariz=None,base=.48,h=.85,colm=.155):
    vuelo(M,s,h,.55); M.add('b',p1,[Ell((0,-.02,0),(.19,.22,.18)),Ell((0,-.2,.0),(.12,.13,.12))],.08,.025,14); M.add('b',p2,Ell((0,.05,.1),(.14,.12,.1)),0,.04,14); M.bone('hd','b',(0,.23,.1),Rx(-.15*s.wind+.25*s.hit)@Ry(.08*s.sn(0))*1.15); M.add('hd',p1,Ell((0,.03,0),(.185,.17,.17)),0,.02,14); M.add('hd',p2,Ell((0,-.03,.12),(.09,.075,.07)),0,.01,14)
    ojos(M,'hd',[(.085,.055,.14,.04,.034)],oj); a=.4*s.wind+s.hit; M.add('hd','boca',Ell((0,-.085-.02*a,.15),(.06,.022+.045*a,.04))); [M.add('hd','colm',Cap((x,-.07,.185),(x,-colm,.19),.02,.004)) for x in (-.04,.04)]
    for k in (-1,1):
        M.add('hd',p1,Poly([(-.08,-.02),(.08,-.02),(.06,ore*.55),(.0,ore),(-.06,ore*.5)],.022,(k*.12,.13,-.03),Rz(-k*.42)@Ry(k*.3),None,0,.0,.015),0,.01,14); M.add('hd',m1,Poly([(-.045,.0),(.045,.0),(.03,ore*.48),(.0,ore*.78),(-.03,ore*.42)],.012,(k*.125,.14,.0),Rz(-k*.42)@Ry(k*.3),None,0,0,.01))
        membrana(M,s,k,(k*.14,.08,-.02),m1,p1,L,base=base,am=.6,swp=.25); M.add('b',p1,Cap((k*.07,-.26,.02),(k*.08,-.36,.06+.12*s.hit),.035,.024)); [M.add('b','garra',Cap((k*.08+x,-.36,.06+.12*s.hit),(k*.08+x*1.6,-.45,.09+.14*s.hit),.016,.004)) for x in (-.03,0,.03)]
@modelo('murcifuego')
def f(M,s):
    mat('mf1','120a0c 26161a 40262a 603a3c 8a5852','stone'); mat('mf2','4a1410 7c2414 b84018 e87028 ffb060','fur'); mat('mf3','3c0c0c 74180c b4320e e4601a ff9a38 ffd488','skin'); murci(M,s,'mf1','mf2','mf3',1.15,.3,'oja')
    fuego(M,s,'hd','ff2',(0,.15,-.05),.07,.32,5,.25); M.add('b','brasa',[Cap((-.1,.1,.17),(-.02,.0,.19),.013,.01),Cap((-.02,.0,.19),(-.08,-.12,.17),.012,.008),Cap((.1,.06,.17),(.04,-.06,.18),.013,.01),Cap((.04,-.06,.18),(.09,-.16,.14),.012,.008)],0,e=.6)
    M.add('b','ff2',chain(lambda t:(.07*np.sin(t*5+s.t)*t,-.28-.4*t,-.1-.16*t),6,.085,.012),0,e=.2); M.light('b',(0,.0,.3),.7,.3*(1+s.gl),(255,130,40))
@modelo('murciselva')
def f(M,s):
    mat('mv1','0e1c12 1c3620 325636 507c4a 7ca868 b0d090','fur'); mat('mv2','4a3020 7c5838 b08a5c dcc094 faecc8','fur'); mat('mv3','14341c 28602c 489440 7cc05c b8e08c e8facc','skin'); murci(M,s,'mv1','mv2','mv3',1.2,.44,'ojr',colm=.2)
    M.add('hd','mv2',[Poly([(-.05,-.02),(.05,-.02),(.028,.06),(0,.15),(-.028,.06)],.014,(0,.0,.19),Rx(-.25),None,0,0,.01),Ell((0,-.005,.2),(.05,.03,.025))],.01); M.add('hd','sangre',[Cap((.04,-.17,.192),(.04,-.24,.19),.013,.018)])
    for k in (-1,1):   # nervios de hoja en las alas
        fl=.6*(np.sin(s.t) if s.a!='idle' else .35*np.sin(s.t))+.5*s.wind-.7*s.hit-.2*s.hurt; c=M.bone(f'nv{k}','b',(k*.14,.08,-.02),Ry(k*.25)@Rz(k*(.48+fl))); M.add(c,'mv1',[Cap((k*1.2*a,1.2*b,.012),(k*1.2*c_,1.2*d,.012),.013,.006) for a,b,c_,d in ((.62,.16,.72,.02),(.62,.16,.84,.14),(.42,.0,.56,-.1),(.42,.0,.34,-.12),(.22,.08,.2,-.18))])
    M.add('b','mv3',[Ell((x,.2+y,z),(.055,.11,.02),None,Rz(r)@Rx(.5)) for x,y,z,r in ((-.12,-.02,.1,.7),(.12,-.02,.1,-.7),(-.16,.03,-.02,1.1),(.16,.03,-.02,-1.1),(0,-.03,.15,0))],0,.006,9)
mat('sangre','7a0c14 c82028 ff7068','wet')
@modelo('fantasma')
def f(M,s):   # carcelero: sábana rota, calavera, grilletes con cadena y farol
    mat('fa1','141822 242c3c 3c485c 5c6c80 8898a4 bcc8cc','cloth'); mat('fa2','6c6858 a49c84 d8d0b4 f8f4e0 ffffff','bone'); mat('hier','14161e 2a2e3a 484e5e 747c8c a8b0bc','metal'); mat('fuf','1c7c8c 40d0d0 b0fff0 ffffff','glow'); flota(M,s,.42)
    M.add('b','fa1',[Cone((0,-.02,0),(0,.6,0),.3,.15,None,.035,6,s.t),Ell((0,.56,0),(.23,.13,.15))],.06,.018,9)
    for i in range(9): a=i/9*TAU; M.add('b','fa1',chain(lambda t,a=a,i=i:(np.sin(a)*(.3-.05*t+.05*np.sin(t*4+s.t+i)),.02-(.3+.2*(i%3))*t,np.cos(a)*(.28-.05*t)-.12*t-.15*t*s.hit),4,.09,.012),.02,.015,9)
    M.bone('hd','b',(0,.72,.04),Rx(.05-.15*s.wind+.2*s.hit)@Ry(.06*s.sn(0))*1.15); M.add('hd','fa1',[Ell((0,.1,-.06),(.225,.24,.2)),Cap((0,.24,-.1),(0,.2,-.36),.13,.02)],.07,.014,9); M.add('hd','tinta',Ell((0,.07,.07),(.17,.185,.13)))
    M.add('hd','fa2',[Ell((0,.1,.11),(.15,.14,.13)),Box((0,-.03,.15),(.08,.05,.07),.02)],.04,.006,12); [M.add('hd','tinta',Ell((k*.062,.09,.225),(.046,.05,.03))) for k in (-1,1)]; ojos(M,'hd',[(.062,.09,.25,.024)],'fuf'); M.add('hd','tinta',[Dia((0,.025,.24),(.018,.028,.02))]+[Box((x,-.055,.22),(.006,.026,.012),.002) for x in (-.03,0,.03)])
    for k in (-1,1):
        a=.1+(1.4*s.wind+.5*s.hit)*(1 if k<0 else .5); o=V(k*.23,.56,0); e=o+V(k*(.22-.08*s.hit),-.2+.42*np.sin(a-.1),.18+.34*s.hit); M.add('b','fa1',Cap(tuple(o),tuple(e),.07,.09),0,.018,9); M.add('b','fa1',[Cap(tuple(o*.4+e*.6),tuple(o*.4+e*.6+V(k*x,-.26-.06*x*k,-.03)),.06,.01) for x in (0,.07)],.03,.015,9); M.add('b','fa2',[Cap(tuple(e),tuple(e+V(k*x,-.09,.12)),.028,.012) for x in (-.06,0,.06)]); M.add('b','hier',Tor(tuple(e*.9+o*.1),.085,.028,None,look(e-o)@Rx(np.pi/2)))
        if k<0: [M.add('b','hier',Tor((e[0]-.02+.03*np.sin(s.t+i*.5)*i*.5,e[1]-.12-.085*i,e[2]-.04-.05*i*s.hit),.045,.015,None,Ry(1.3 if i%2 else .2))) for i in range(5)]
        else: q=e+V(.02,-.12,.12); w=.12*s.sn(0); c=M.bone('fr','b',tuple(q),Rz(w)); M.add(c,'hier',[Tor((0,-.03,0),.05,.013),Cone((0,-.16,0),(0,-.07,0),.105,.02),Ell((0,-.36,0),(.095,.03,.095))]+[Cap((x,-.36,z),(x,-.16,z),.013,.013) for x in (-.075,.075) for z in (-.075,.075)]); M.add(c,'fuf',Ell((0,-.265,0),(.055,.08+.01*s.sn(0),.055)),0,e=.7); M.light(c,(0,-.26,.05),.6,.5+.3*s.gl,TEAL)
@modelo('fantafuego')
def f(M,s):   # calavera negra con cuernos dentro de una hoguera
    mat('ff1','1a0c0e 34181a 542a28 804840 b47c64','bone'); mat('ff2','6a0c08 b42a0c f0600c ff9c20 ffd85a fffbd0','glow'); mat('ffh','2a1a18 5c3a2c a07850 dcbc84 fff2cc','horn'); flota(M,s,.5); fuego(M,s,'b','ff2',(0,-.05,0),.27,.95,9,.36); [M.add('b','ff2',chain(lambda t,a=a,i=i:(np.sin(a)*(.22+.2*np.sin(t*2.2)+.03*np.sin(t*5+s.t+i)),.06-.1*np.sin(t*2)+(.34+.1*(i%2))*t**2,np.cos(a)*(.2+.18*np.sin(t*2.2))),6,.1,.012),.02,.02,9,e=.5 if i%2 else .22) for i,a in enumerate(np.arange(9)*TAU/9+.35)]; M.add('b','brasa',[Cap((k*.14,.12,.24),(k*.05,.5,.16),.05,.01) for k in (-1,1)]+[Cap((0,.0,.27),(0,.24,.27),.06,.01)],0,e=.6); M.add('b','ff2',[Ell((0,.12,0),(.3,.3,.27)),Cap((0,-.05,0),(.05*s.sn(0),-.46,-.12-.1*s.hit),.2,.015)],.1,.03,9,e=.3)
    M.bone('hd','b',(0,.3,.2),Rx(-.2*s.wind+.25*s.hit)@Ry(.06*s.sn(0))*1.45); a=.25+.5*s.wind+.9*s.hit; M.add('hd','ff1',[Ell((0,.1,0),(.175,.16,.15)),Cap((-.1,.01,.05),(.1,.01,.05),.06,.06)],.05,.008,9); M.add('hd','ff1',[Cap((k*.02,.135,.15),(k*.13,.17,.09),.03,.022) for k in (-1,1)]); [M.add('hd','tinta',Ell((k*.07,.085,.125),(.05,.042,.035))) for k in (-1,1)]; ojos(M,'hd',[(.07,.082,.152,.028,.02)],'brasa',.8); M.add('hd','tinta',Dia((0,.02,.14),(.02,.03,.02)))
    j=M.bone('jw','hd',(0,-.05,.0),Rx(.5*a)); M.add(j,'ff1',Cap((-.07,-.03,.09),(.07,-.03,.09),.045,.045),0,.006,9); M.add('hd','ff2',Ell((0,-.045,.09),(.075,.03+.03*a,.04)),0,e=.7); [M.add('hd','ffh',Cap((x,-.035,.125),(x,-.075,.13),.014,.005)) for x in (-.06,-.02,.02,.06)]; [M.add(j,'ffh',Cap((x,-.0,.125),(x,.035,.13),.013,.005)) for x in (-.04,0,.04)]
    for k in (-1,1): M.add('hd','ffh',chain(lambda t:(k*(.13+.23*np.sin(t*1.9)),.17+.36*t**1.5,-.03-.1*np.sin(t*2.5)),8,.055,.008),.01,.01,9); [M.add('hd','ffh',Tor((k*(.13+.23*np.sin(t*1.9)),.17+.36*t**1.5,-.03-.1*np.sin(t*2.5)),.055*(1-t*.8),.012,None,Rx(np.pi/2)@Rz(-k*.9*(1-t)))) for t in (.15,.32,.5)]
    for k in (-1,1):
        q=V(k*(.5+.05*s.sn(1)-.15*s.hit),.12+.34*s.wind+.05*s.sn(k),.2+.35*s.hit); c=M.bone(f'mn{k}','b',tuple(q),Rx(-.6*s.wind+.5*s.hit)); M.add(c,'ff1',Ell((0,0,0),(.085,.075,.075)),0,.008,9); [M.add(c,'ff1',Cap((x,.0,.03),(x*1.5,-.06,.17),.03,.008)) for x in (-.06,0,.06)]; fuego(M,s,c,'ff2',(0,.0,-.05),.06,.22,4,.45)
    M.light('b',(0,.2,.4),1.,.35*(1+s.gl),(255,130,40))
@modelo('planta')
def f(M,s):   # atrapamoscas: boca de dos hojas con pestañas, trampas chicas y bulbo
    mat('pl1','183414 2c5a1c 4a8828 7cb43c b4d868 e4f4b0','skin'); mat('pl2','6a1420 a82834 dc4c48 f88070 ffc4a8','wet'); mat('pl3','4a2c18 7a5028 ac7c3c d8ac5c f8dc98','horn'); w,h=s.wind,s.hit; ab=.62+.4*w-.85*h*(s.i<6)
    M.add('w','pl3',Ell((0,.12,0),(.2,.16,.19)),0,.02,10,veta=1); [M.add('w','pl3',chain(lambda t:(np.sin(a)*(.14+.3*t),.1*(1-t)**2+.02+.03*np.sin(t*6),np.cos(a)*(.14+.28*t)),5,.05,.012)) for a in np.arange(7)*TAU/7+.2]
    nk=lambda t:V(.06*np.sin(t*4+s.t*.5),.2+.56*np.sin(t*1.5)*(1+.08*w-.14*h),-.02-.16*np.sin(t*3)-.12*w*t+.4*h*t*t); M.add('w','pl1',chain(lambda t:tuple(nk(t)),9,.075,.07),.02,.01,9); M.add('w','pl3',[Cap(tuple(nk(t)+V(k*.05,0,.0)),tuple(nk(t)+V(k*.16,.05,.01)),.028,.005) for t in (.2,.45,.7) for k in (-1,1)])
    M.bone('hd','w',tuple(nk(1.)),Rx(-.1-.35*w+.35*h)@Rz(.07*s.sn(0))*1.1)
    def trampa(b,z,ab,r=.34,g=1,n=9):
        for q in (1,-1):
            j=M.bone(f'{b}t{q}',b,(0,0,-.02),Rx(-q*(.12+ab*.62))); M.add(j,'pl1',Ell((0,q*.075*g,r*.62),(r,.115*g,r*.78)),0,.01,9,spots=('pl3',9,.18,.4)); M.add(j,'pl2',Ell((0,q*.03*g,r*.62),(r*.86,.085*g,r*.68)),0,.006,9); M.add(j,'colm',[Cap((np.sin(a)*r*.94,q*.03*g,r*.62+np.cos(a)*r*.76),(np.sin(a)*r*1.02,-q*(.17*g),r*.68+np.cos(a)*r*.9),.027*g,.004) for a in np.linspace(-1.75,1.75,n)])
    trampa('hd',0,ab); M.add('hd','pl1',Ell((0,0,-.03),(.15,.14,.12)),0,.01,9); M.add('hd','anlen',chain(lambda t:(.06*np.sin(t*4+s.t),.02-.07*t*t,.1+(.36+.25*h)*t),6,.055,.02))
    [M.add('hd','oja',Ell((k*.16,.2+.17*ab,.14),(.045,.045,.035)),0,e=.7) for k in (-1,1)]; [M.add('hd','tinta',Ell((k*.162,.2+.17*ab,.172),(.014,.032,.012))) for k in (-1,1)]
    for k,y,z in ((-1,.42,.06),(1,.3,.12)):
        e=V(k*(.46+.03*s.sn(k)),y+.05*s.sn(1+k)+.12*w,z+.3*h); M.add('w','pl1',chain(lambda t:tuple(V(k*.1,.14,0)*(1-t)+e*t+V(k*.05*np.sin(t*3.1),.12*np.sin(t*3.1),0)),6,.04,.03)); c=M.bone(f'c{k}','w',tuple(e),Ry(k*.75)@Rx(-.35)*.42); trampa(c,0,.7+.25*s.sn(k)-.5*h,n=7)
    for i in range(5): a=i/5*TAU+.6; M.add('w','pl1',Ell((np.sin(a)*.34,.12+.03*s.sn(i),np.cos(a)*.3),(.11,.035,.25),None,Ry(a)@Rx(-.4)),0,.01,9,veta=1)
@modelo('serpselva',fitdir='left',sc=1.3)
def f(M,s):
    mat('vb1','06281c 0e4a30 1a7848 34a85c 6cd07c b0eea0 ecffd8','scale'); mat('vb2','7a7024 b8ac38 e8dc6c fff8b4','horn'); mat('vbk','6c7418 a8b428 e0e85c fcffc0','horn'); mat('vb3','083440 107080 28b0b0 80ecd8','crys'); w,h=s.wind,s.hit; ph=.35*s.sn(0)+(s.t if s.a=='walk' else 0)
    M.add('w','vb1',chain(lambda t:((.38-.06*t)*np.cos(t*TAU*1.05+2.),.11+.015*np.sin(t*9+ph),-.14+(.32-.05*t)*np.sin(t*TAU*1.05+2.)),20,.1,.125),.01,.008,11,spots=('vb3',7,.16,.4)); M.add('w','vb1',chain(lambda t:(.22*np.cos(t*4.8+2.),.27,-.14+.18*np.sin(t*4.8+2.)),12,.115,.115),.01,.008,11,spots=('vb3',7,.16,.4))
    M.add('w','vbk',[Dia(((.42-.06*u)*np.cos(u*TAU*1.05+2.),.15,-.14+(.36-.05*u)*np.sin(u*TAU*1.05+2.)),(.06,.075,.06)) for u in np.linspace(.0,1,15)]+[Dia((.25*np.cos(u*4.8+2.),.32,-.14+.21*np.sin(u*4.8+2.)),(.055,.075,.055)) for u in np.linspace(.05,.95,9)])
    T=lambda t:(.3+.36*t,.09+.1*t*np.sin(t*3+s.t*.5),-.3-.22*t); M.add('w','vb1',chain(T,8,.085,.015),.01,.008,11)
    nk=lambda t:V((.13*np.sin(t*5.6+ph*.5))*(1-h),.28+.62*np.sin(t*1.5)*(1+.1*w-.42*h),-.08-.26*np.sin(t*3.1)*(1-h*.6)-.16*w*t+(.3+.85*h)*t**1.6); M.add('w','vb1',chain(lambda t:tuple(nk(t)),14,.12,.08),.02,.008,11); M.add('w','vb2',[Ell(tuple(nk(t)+V(0,-.02,.07)),(.07,.032,.045)) for t in np.linspace(.08,.94,11)]); M.add('w','vbk',[Dia(tuple(nk(t)+V(0,.03,-.085)),(.055,.07,.04)) for t in np.linspace(.12,.9,6)])
    P=nk(1.); M.bone('hd','w',tuple(P+V(0,.05,.05)),Rx(.1-.25*w+.05*h)@Ry(.07*s.sn(0))*1.2); a=.1+.7*w+1.2*h
    M.add('hd','vb1',[Ell((0,.03,.0),(.12,.1,.13)),Ell((.1,.0,-.03),(.09,.075,.1)),Ell((-.1,.0,-.03),(.09,.075,.1)),Cap((0,.02,.1),(0,-.0,.23),.095,.06)],.05,.008,11); j=M.bone('jw','hd',(0,-.05,.0),Rx(a*.6)); M.add(j,'vb2',Cap((0,-.01,.02),(0,-.01,.2),.08,.05)); 
    if a>.2: M.add(j,'boca',Cap((0,.025,.04),(0,.025,.18),.055,.04)); [M.add('hd','colm',Cap((x,-.03,.21),(x,-.17,.19),.02,.004)) for x in (-.045,.045)]
    ojos(M,'hd',[(.105,.055,.1,.036,.032)],'oja'); [M.add('hd','tinta',Ell((k*.128,.055,.115),(.012,.028,.014))) for k in (-1,1)]
    for k in (-1,1): M.add('hd','vb1',[Cry((k*(.08+.03*i),.09,.1-.05*i),(k*(.12+.05*i),.2-.02*i,.06-.1*i),.028) for i in range(3)]); M.add('hd','tinta',Ell((k*.03,.02,.285),(.01,.01,.01)))
    if s.i%2==0 or h: M.add('hd','sangre',[Cap((0,-.05,.24),(0,-.06,.38),.012,.01),Cap((0,-.06,.38),(.035,-.05,.44),.009,.005),Cap((0,-.06,.38),(-.035,-.05,.44),.009,.005)])
@modelo('prisma')
def f(M,s):   # máscara de cristal con túnica de prismas de colores que giran
    mat('pr1','3a1c6c 6438ac 9868e0 ccA8f8 f4e4ff ffffff','crys'); mat('pr2','105c8c 28a0d0 80dcf4 e0fcff ffffff','crys'); mat('pr3','8c1c5c d848a0 ff98d0 ffe4f4 ffffff','crys'); mat('pr4','8c6010 e0a828 ffe078 fffbd8 ffffff','crys'); mat('pr5','106c48 28b87c 88ecb8 e4fff0 ffffff','crys'); C=('pr2','pr3','pr4','pr5'); flota(M,s,.55)
    M.add('b','pr1',[Cry((0,.45,0),(0,-.5,0),.24,m=.3,n=6)],0); [M.add('b',C[i%4],Cry((np.sin(a)*.15,.36,np.cos(a)*.14),(np.sin(a)*(.32+.05*s.sn(i)),-.3-.12*(i%2),np.cos(a)*(.28)-.1*s.hit),.1,m=.35,n=6)) for i,a in enumerate(np.arange(8)*TAU/8+.2)]
    M.bone('hd','b',(0,.62,.04),Rx(-.2*s.wind+.2*s.hit)@Ry(.08*s.sn(0))*1.2); M.add('hd','pr1',Dia((0,.06,0),(.2,.27,.17))); M.add('hd','tinta',[Cap((k*.045,.055,.14),(k*.115,.095,.08),.026,.018) for k in (-1,1)]); ojos(M,'hd',[(.075,.075,.14,.036,.022)],'ojg',.85); M.add('hd','pr4',Dia((0,.2,.09),(.035,.06,.04)))
    [M.add('hd',C[i%4],Cry((x,.16,-.05),(x*2.6,.52-1.*abs(x),-.12),.055,m=.4,n=6)) for i,x in enumerate((-.13,-.065,0,.065,.13))]
    for i in range(6):   # esquirlas en órbita
        a=i/6*TAU+(s.t if s.a!='idle' else .5*np.sin(s.t))*(1/6 if s.a=='walk' else .3)*1.; r=.62-.1*s.wind+.12*s.hit; p=V(np.sin(a)*r,.18+.1*np.sin(a*2+s.t),np.cos(a)*r+.25*s.hit); M.add('b',C[(i*3)%4],Cry(tuple(p-V(0,.12,0)),tuple(p+V(0,.14,0)),.055,m=.5,n=6))
    for k in (-1,1): o=V(k*.28,.4+.3*s.wind,.05+.1*s.hit); e=o+V(k*(.18-.1*s.hit),-.16+.2*s.wind,.2+.4*s.hit); M.add('b','pr1',Cry(tuple(o),tuple(e),.065,m=.3,n=6)); [M.add('b','pr2',Cry(tuple(e),tuple(e+V(k*x,-.08,.14)),.025)) for x in (-.05,0,.05)]
    M.light('b',(0,.3,.3),.8,.25*(1+s.gl),PUR)
mat('cz1','281048 4c2484 7c48bc b080e4 dcb8fa f8ecff ffffff','crys'); mat('cz2','6c3484 b468c0 f0a8e4 ffdcf4 ffffff','crys'); mat('cz3','145c88 34a4d0 8ce0f8 e4fcff ffffff','crys')
@modelo('aranacristal')
def f(M,s):   # geoda viva
    mat('gd','1c1828 342e44 544c66 80788e b4aeb8','stone'); arana(M,s,'gd',(.36,.33,.4),.24,.42,.46,1.02,.05,(.2,.18,.2),pata='cz1',seam=(0,3.4,.2)); g=np.random.RandomState(3)
    for a,e,L,m in ((0,.0,.42,'cz2'),(.8,.35,.34,'cz1'),(-.8,.35,.34,'cz3'),(2.2,.45,.36,'cz1'),(-2.2,.45,.36,'cz2'),(3.14,.6,.4,'cz3'),(1.5,.75,.3,'cz2'),(-1.5,.75,.3,'cz1'),(3.14,1.05,.3,'cz1'),(2.4,1.,.24,'cz3'),(-2.4,1.,.24,'cz2')):
        d=V(np.sin(a)*np.sin(e),np.cos(e),np.cos(a)*np.sin(e)); o=V(0,.24,-.38)+d*V(.3,.27,.34); M.add('b',m,Cry(tuple(o),tuple(o+d*L),.095,m=.45,n=6))
    ojitos(M,'b',[(.07,.09,.5,.045),(.15,.12,.45,.03),(.04,.17,.47,.022)],'ojg'); [M.add('b','cz3',Cry((k*.08,-.12,.54),(k*.05,-.3,.6),.034)) for k in (-1,1)]; M.light('b',(0,.5,-.2),.7,.2*(1+s.gl),PUR)
@modelo('escorpcristal')
def f(M,s):
    mat('ec1','3a1c5c 6c3c98 a470cc d4acec f4e0ff ffffff','crys'); mat('ec2','2c1c3c 4c3464 785890 aa88bc','chitin'); cuerpo(M,s,.4,.25,.3); h,w=s.hit,s.wind
    patas(M,s,'b','ec2',[((.33,-.05,.12),(.58,.22,.2),(.74,-.38,.26)),((.36,-.05,-.03),(.66,.25,-.06),(.86,-.38,-.1)),((.33,-.05,-.18),(.6,.22,-.32),(.74,-.38,-.48))],.055); M.add('b','ec2',[Ell((0,.0,-.02),(.36,.2,.4)),Ell((0,.0,-.34),(.26,.16,.22)),Ell((0,.04,.32),(.23,.15,.17))],.05,.012,8)
    [M.add('b','ec1',Cry((k*.03,.12,.24-.17*i),(k*(.36-.03*i),.2+.03*i,.12-.19*i),.13,m=.5,n=6,flat=.6)) for i in range(4) for k in (-1,1)]; [M.add('b','cz2',Cry((0,.14,.2-.17*i),(0,.4-.02*i,.06-.18*i),.07,m=.4,n=6)) for i in range(4)]; ojitos(M,'b',[(.07,.13,.46,.034),(.15,.1,.42,.022)],'ojg'); [M.add('b','ec2',Cap((k*.06,-.03,.45),(k*.05,-.14,.53),.045,.02)) for k in (-1,1)]
    q=np.array([0,.06,-.44]); th=2.6+.12*w; sw=.05*s.sn(0)
    for i in range(7): L=.235-.008*i; d=np.array([sw*i*.5,np.sin(th),np.cos(th)]); d=d/ln(d); e=q+d*L*(1+.25*h); M.add('b','ec1' if i%2 else 'cz2',Cry(tuple(q-d*.05),tuple(e+d*.07),.12-.007*i,m=.5,n=6)); q=e; th-=(.4+.02*i)*(1+.22*h*(i<4)-.3*h*(i>3)-.15*w)+.03*s.br
    M.add('b','cz3',Cry(tuple(q+V(0,.06,-.02)),tuple(q+V(0,-.36,.16+.12*h)),.105,m=.25,n=6)); M.light('b',tuple(q+V(0,-.1,.1)),.5,.35*(1+s.gl),AZU)
    for k in (-1,1):
        c=M.bone(f'g{k}','b',(k*.62,.0+.32*w,.36+.24*h),Ry(-k*(.15+.55*h))@Rx(.95-.6*w+.3*h)@Rz(k*(-.1+.05*s.br))); M.add('b','ec2',[Cap((k*.28,.0,.22),(k*.56,.1+.16*w,.2+.08*h),.06,.06),Cap((k*.56,.1+.16*w,.2+.08*h),(k*.62,.02+.3*w,.34+.22*h),.06,.065)],.01); M.add(c,'ec1',Dia((0,.13,0),(.18,.21,.15))); op=.12+.45*w-.12*h
        [M.add(c,'ec1' if q_>0 else 'cz2',Cry((k*q_*.07,.2,.01),(k*q_*(.08+op*.6),.62-.06*(q_<0),.02),.085,m=.35,n=6,flat=.7)) for q_ in (1,-1)]
@modelo('plantacristal')
def f(M,s):
    mat('fq1','4c2484 8450c8 bc8cf0 e8ccff ffffff ffffff','crys'); mat('fq2','14306c 2c5cac 5c94dc a4ccf4 e4f6ff','crys'); mat('fqo','5a28b8 b070ff f0d8ff ffffff','glow'); w,h=s.wind,s.hit; ab=.75+.35*w-.75*h*(s.i<6)
    nk=lambda t:V(.05*np.sin(t*4+s.t*.5),.0+.62*t,-.1*np.sin(t*3)-.1*w*t+.3*h*t*t); [M.add('w','fq2',Cry(tuple(nk(t)),tuple(nk(t+.26)),.085-.02*t,m=.5,n=6)) for t in (0,.2,.4,.6,.78)]; M.bone('hd','w',tuple(nk(1.05)),Rx(-.1-.3*w+.3*h)@Rz(.06*s.sn(0))*1.08)
    for n_,(N,L,rr,ar,z0,ms) in enumerate(((8,.5,.085,-.25,-.08,('cz3','fq2')),(7,.42,.085,.12,-.02,('fq1','cz2')))):
        for i in range(N): R=Rz(-(i+.5*n_)/N*TAU); th=.95+ar+ab*.55; d=R@V(0,np.sin(th) if n_ else 1.,np.cos(th) if n_ else -.12); M.add('hd',ms[i%2],Cry(tuple(R@V(0,.09,z0)),tuple(R@V(0,.09,z0)+d*L),rr,m=.55,n=4))
    M.add('hd','ec1b',Ell((0,0,.02),(.17,.17,.13)),0,.01,9); M.add('hd','fqo',Ell((0,0,.12),(.1,.1,.07)),0,e=.55); M.add('hd','tinta',Ell((0,0,.185),(.03,.065,.02))); M.add('hd','blanco',Ell((-.035,.045,.185),(.02,.02,.012))); M.light('hd',(0,0,.3),.6,.35*(1+s.gl),PUR); [M.add('hd','colm',Cry((np.sin(a)*.15,np.cos(a)*.15,.06),(np.sin(a)*(.13+.06*ab),np.cos(a)*(.13+.06*ab),.24),.028)) for a in np.arange(9)*TAU/9]
    for i in range(6): a=i/6*TAU+.5; M.add('w','fq2',Cry((np.sin(a)*.06,.04,np.cos(a)*.06),(np.sin(a)*.48,.2+.08*(i%2),np.cos(a)*.42),.06,m=.55,n=4))
    [M.add('w','cz2' if i%2 else 'cz3',Cry((np.sin(a)*.26,-.02,np.cos(a)*.24),(np.sin(a)*.32,.2+.05*(i%3),np.cos(a)*.3),.05,m=.5,n=6)) for i,a in enumerate(np.arange(7)*TAU/7+.1)]
    for k in (-1,1): e=V(k*(.44+.03*s.sn(k)),.36+.1*s.sn(k)+.25*w,.12+.45*h); M.add('w','fq2',[Cry((k*.05,.22,0),(k*.3,.4+.15*w,.04+.2*h),.04,m=.5),Cry((k*.29,.41+.15*w,.04+.2*h),tuple(e),.035,m=.4)]); M.add('w','cz2',Cry(tuple(e-V(k*.03,0,0)),tuple(e+V(k*.08,-.02,.22)),.06,m=.35,n=6))
mat('ec1b','2c1848 50307c 8058b0 b890dc','stone')
@modelo('demonio')
def f(M,s):   # umbrío: cuernos de carnero, alas rotas, patas de cabra y garras
    mat('de1','160a26 2a1444 472468 6c3c92 9864bc c89ce0 f0dcff','skin'); mat('de2','0c0814 1a1226 30223e 4c3a5c 74607e','fur'); mat('de3','0e0a16 241a34 443458 7a6890 c0b0c8','horn'); mat('de4','300a30 5c1450 902870 c44c90 f090b8','skin'); mat('de5','1c0a24 3c1444 6a246c 9c4490 cc7cb8','cloth'); mat('oj4','c81c70 ff60a0 ffd0e8 ffffff','glow')
    T=G.cuerpo(M,s,dict(w=.98,sx=.45,hs=1.1,hy=.8,hz=.08,hip=.5,sp=.42,arm=1.)); M.add('torso','de1',[Ell((-.14,.55,.03),(.2,.18,.18)),Ell((.14,.55,.03),(.2,.18,.18)),Ell((0,.6,-.08),(.34,.2,.17)),Ell((0,.28,0),(.2,.24,.16))],.08,.008,9); M.add('torso','de1',[Ell((k*.06,y,.15),(.06,.05,.045)) for k in (-1,1) for y in (.36,.26,.17)]); M.add('torso','oj4',[Dia((0,.52,.2),(.035,.08,.03)),Cap((0,.44,.18),(0,.36,.17),.01,.006)],0,e=.5)
    M.add('root','de2',Ell((0,0,0),(.25,.18,.2)),0,.03,12); M.add('torso','oro',Tor((0,.1,0),.215,.03,None,Rx(np.pi/2))); M.add('torso','de3',[Ell((0,.1,.22),(.055,.06,.04))]); G.tiras(M,'de5',s,(0,.02,0),6,.36,.26,'oro')
    for n,k in (('L',-1),('R',1)):
        M.add('sh'+n,'de1',Ell((k*.02,.0,0),(.16,.16,.16)),0,.008,9); M.add('sh'+n,'de3',[Cap((k*(.04+.07*i),.12-.03*i,z),(k*(.1+.13*i),.3-.06*i,z*1.6-.04),.045,.006) for i,z in ((0,.02),(1,-.02))]); M.add('up'+n,'de1',Cap((0,.0,0),(0,-.33,0),.105,.085),0,.008,9); M.add('fo'+n,'de1',Cap((0,0,0),(0,-.3,0),.09,.085),0,.008,9); M.add('fo'+n,'oro',[Tor((0,y,0),.1,.018,None,Rx(np.pi/2)) for y in (-.2,-.27)]); dedos(M,'ha'+n,'de1',k,.85,'colm'); M.add('ha'+n,'de1',Ell((0,-.05,.01),(.1,.09,.09)))
        M.add('th'+n,'de2',Cap((0,.02,0),(0,-.24,.02),.155,.12),0,.035,12); M.add('sn'+n,'de2',Cap((0,.02,.02),(0,-.24,-.02),.115,.075),0,.03,12); mech(M,'sn'+n,'de2',[((np.sin(a)*.06,-.12,np.cos(a)*.06),(np.sin(a)*.15,-.3,np.cos(a)*.15)) for a in np.arange(5)*TAU/5],.06); M.add('sn'+n,'de3',[Ell((x,-.31,.05),(.05,.06,.11)) for x in (-.04,.04)])
        membrana(M,s,k,(k*.12,1.28,-.2),'de4','de1',.95,par='root',base=.12,am=.14,swp=.72)
    G.botas(M,s); cola(M,'root','de1',(0,.0,-.16),lambda t:(.62*np.sin(t*2.1)*(1+.1*s.sn(0)),-.3*np.sin(t*1.9)+.4*t*t,-.72*t),9,.055,.028); P=lambda t:(.62*np.sin(t*2.1)*(1+.1*s.sn(0)),-.3*np.sin(t*1.9)+.4*t*t,-.16-.72*t); M.add('root','de3',Cry(P(.97),tuple(V(*P(1.))+V(.02,.16,-.12)),.075,flat=.4))
    M.add('head','de1',[Ell((0,.12,0),(.165,.175,.16)),Cap((0,.02,.05),(0,-.05,.09),.1,.06)],.05,.006,9); ojos(M,'head',[(.07,.105,.14,.038,.022)],'oj4',.75); M.add('head','de1',[Cap((k*.02,.135,.155),(k*.14,.185,.11),.026,.018) for k in (-1,1)]+[Ell((0,.055,.165),(.022,.035,.025))]); a=.2+.3*s.wind+s.hit; M.add('head','boca',Ell((0,-.015-.01*a,.145),(.06,.014+.04*a,.025))); [M.add('head','colm',Cap((x,-.03-.02*a,.16),(x,.03,.172),.015,.004)) for x in (-.05,.05)]; mech(M,'head','de2',[((x,-.05,.1),(x*.4,-.24,.13)) for x in (-.05,0,.05)]+[((x,.24,-.04),(x*1.4,.2-.02,-.26)) for x in (-.1,0,.1)],.06)
    for k in (-1,1): M.add('head','de3',chain(lambda t:(k*(.12+.19*np.sin(t*2.6)+.05*t),.2+.13*np.sin(t*5.2)-.02*t,-.02-.14*np.sin(t*4.4)+.22*t*t),12,.065,.012),.01,.012,9,seam=(2,9,0)); M.add('head','de1',Cry((k*.14,.08,0),(k*.32,.13,-.08),.05,flat=.5))
@modelo('bestia',fitdir='left')
def f(M,s):   # cíclope del vacío: placas de hueso dorado, un ojo enorme y tentáculos
    mat('be1','0a0a18 16182e 282c4a 40466a 636a90 949cbc','skin'); mat('be2','3a2010 6c4420 a47434 d8ac5c f8e0a0','horn'); mat('be4','c07810 ffc030 ffec90 fffde0','glow'); mat('be5','3c1c80 7848d8 c8a0ff f0e0ff','glow'); cuad(M,s,.58,.35,.45); M.add('b','be1',[Ell((0,-.04,-.34),(.23,.23,.28)),Ell((0,-.02,-.04),(.24,.23,.3)),Ell((0,.05,.24),(.31,.33,.3))],.12,.012,9,crack=('be5',3.4,.05+.02*s.gl,.45)); cuatro(M,s,'be1',.23,.28,-.42,r=.11,rh=.12,alza=1.3,gar='be2',pz=.11,largo=.13,r2=.075)
    for i in range(5): z=.36-.19*i; M.add('b','be2',[Cry((0,.3-.045*i,z),(0,.7-.085*i,z-.24),.11,m=.35,n=5)]); [M.add('b','be2',Ell((k*.17,.24-.045*i,z),(.13,.05,.1),None,Rz(-k*.75)),0,.012,9) for k in (-1,1)]
    M.bone('hd','b',(0,.12,.56),Rx(.05-.3*s.wind+.2*s.hit)@Ry(.07*s.sn(0))*1.3); a=.25+.6*s.wind+.9*s.hit; M.add('hd','be1',[Ell((0,.06,0),(.22,.2,.19)),Cap((0,-.05,.08),(0,-.07,.2),.15,.11)],.06,.01,9); j=M.bone('jw','hd',(0,-.11,.0),Rx(a*.55)); M.add(j,'be1',Cap((0,-.03,.04),(0,-.03,.2),.12,.085),0,.01,9); M.add('hd','boca',Ell((0,-.12,.17),(.1,.03+.03*a,.09)))
    [M.add('hd','colm',Cap((x,-.12,.29-.6*x*x*4),(x,-.21,.3-.6*x*x*4),.022,.005)) for x in (-.1,-.05,.0,.05,.1)]; [M.add(j,'colm',Cap((x,.02,.265-.5*x*x*4),(x,.09,.27-.5*x*x*4),.02,.005)) for x in (-.075,-.025,.025,.075)]
    M.add('hd','be2',Tor((0,.09,.15),.115,.035,None,Rx(-.12))); M.add('hd','be4',Ell((0,.09,.155),(.1,.1,.06)),0,e=.55); M.add('hd','tinta',Ell((0,.09,.21),(.024,.07,.02))); M.add('hd','blanco',Ell((-.035,.13,.205),(.022,.022,.012)))
    for k in (-1,1): M.add('hd','be2',chain(lambda t:(k*(.17+.2*np.sin(t*1.8)),.12+.26*t**1.5,-.04+.2*np.sin(t*2.2)*t),7,.06,.01),.01,.01,9)
    for i,(x,y) in enumerate(((-.1,.1),(.1,.1),(0,.0))): P=lambda t:(x*(1+2.4*t)+.09*np.sin(t*5+s.t+i),y+.3*np.sin(t*2.2)*(.7+.3*i%2)+.1*s.wind,-.52-.55*t); M.add('b','be1',chain(P,8,.075,.02),.01,.01,9); M.add('b','be5',Ell(P(1),(.04,.04,.04)),0,e=.6)
@modelo('sombra')
def f(M,s):   # figura encorvada hecha de jirones que sale de su propio charco, con garras larguísimas
    mat('so1','07040e 130c22 241a3c 3a2c5c 5a4886 8470b4','cloth'); mat('so2','9040e0 e0a0ff ffffff ffffff','glow'); mat('so3','1c1034 38226a 6442a8 9c74e0 d0b4fc','cloth'); h,w=s.hit,s.wind; M.bone('b','w',(0,.03*s.sn(0)+.06*w,.35*h-.12*w-.1*s.hurt),Rx(-.15*w+.12*h-.15*s.hurt)@Rz(.04*s.sn(0)))
    M.add('w','so1',[Ell((x*(1+.06*s.sn(i)),.02,z),(r_,.045,r_*.5)) for i,(x,z,r_) in enumerate(((0,-.05,.4),(-.32,.02,.2),(.34,-.06,.2),(.14,.1,.22),(-.16,-.14,.24)))],.05,.01,9)
    bd=lambda t:V(.05*np.sin(t*4+s.t)*(1-t*.6),.06+.84*t,-.08-.2*np.sin(t*2.7)*(1-.4*h)+(.2+.22*h)*t*t); M.add('b','so1',Cone(tuple(bd(0)),tuple(bd(.75)),.27,.15,None,.035,7,s.t),0,.015,9); M.add('b','so1',[Cap(tuple(bd(.5)),tuple(bd(.8)),.15,.19),Cap(tuple(bd(.8)+V(-.13,0,0)),tuple(bd(.8)+V(.13,0,0)),.12,.12),Cap(tuple(bd(.8)),tuple(bd(1.)),.14,.1)],.08,.012,9)
    for i,a in enumerate(np.arange(9)*TAU/9): M.add('b','so3' if i%3==0 else 'so1',chain(lambda t,a=a,i=i:tuple(bd(.78-.62*t)+V(np.sin(a)*(.17+.17*t+.03*np.sin(t*5+s.t+i)),0,np.cos(a)*(.12+.17*t))),5,.07,.012),.01,.012,9)
    M.bone('hd','b',tuple(bd(1.)+V(0,.08,.12)),Rx(.12-.2*w+.1*h)@Rz(.1*s.sn(0))@Ry(.08*s.sn(1))*1.25); M.add('hd','so1',[Ell((0,.05,0),(.17,.18,.165)),Ell((0,-.05,.04),(.14,.09,.12))],.06,.01,9); [M.add('hd','so3' if x==0 or abs(x)>.1 else 'so1',chain(lambda t:(x*(1+.7*t)+.04*np.sin(t*5+s.t+x*9),.16+.16*np.sin(t*2.6)-abs(x)*.3,-.04-.46*t),5,.065,.008),.01,.01,9) for x in (-.13,-.065,.0,.065,.13)]
    [M.add('hd','so2',Poly([(-.035,.0),(.04,-.01),(.05,.045),(-.02,.03)] if k>0 else [(.035,.0),(-.04,-.01),(-.05,.045),(.02,.03)],.02,(k*.075,.05,.15),Ry(k*.35),None,0,0,.008),0,e=.85) for k in (-1,1)]
    a=1+.9*h+.3*w; M.add('hd','so2',Poly([(-.11,.015),(-.075,-.025),(-.05,.0),(-.02,-.032),(.01,-.005),(.04,-.032),(.07,-.0),(.09,-.02),(.11,.015),(.07,-.045*a-.01),(0,-.065*a-.01),(-.07,-.045*a-.01)],.02,(0,-.045,.152),None,None,-1.2,0,.004),0,e=.8)
    for k in (-1,1):
        o=bd(.84)+V(k*.18,0,.0); el=V(k*(.47+.04*s.sn(k)),.66+.3*w,.06+.12*h-.1*w); e=V(k*(.42-.2*h),.3+.75*w+.06*h,.34+.45*h-.1*w)+V(0,.03*s.sn(1+k),.1*s.sn(k)*s.wk); M.add('b','so1',[Cap(tuple(o),tuple(el),.085,.05),Cap(tuple(el),tuple(e),.05,.065)],.03,.01,9); M.add('b','so3',Cry(tuple(el),tuple(el+V(k*.1,.12,-.1)),.05)); M.add('b','so3',[Cap(tuple(e),tuple(e+V(k*x*1.5,-.2+.4*abs(x),.1+.16*h)),.034,.005) for x in (-.09,-.03,.03,.09)],.0)
    M.light('hd',(0,.07,.3),.35,.4*(1+s.gl),PUR)
