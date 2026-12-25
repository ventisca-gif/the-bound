# Tanda 3 (a): cuevas, abismo y volcán. Todos en Esculpido.
from comun import *
import modelos_07_gente as G
from modelos_02_golems import ojos as ojosg, golem, roca
from modelos_03_bichos import cuerpo,patas,arana,ojitos
from modelos_04_bestias import morro
from modelos_08_magia import fuego
from modelos_12_pendientes import mech
from modelos_14_mundo import murci,flota
mat('mu_ec','ffb020 ffe070 fffbe0 ffffff','glow')
def ala_pts(M,s,k,L,base,am=.6,swp=.25):   # hueso que sigue al ala de murci() para poner detalles encima
    fl=am*(np.sin(s.t) if s.a!='idle' else .35*np.sin(s.t))+.5*s.wind-.7*s.hit-.2*s.hurt; return M.bone(f'ap{k}{len(M.P)}','b',(k*.14,.08,-.02),Ry(k*swp)@Rz(k*(base+fl)))
@modelo('murcieclipse')
def f(M,s):
    mat('me1','0a0614 1a1030 30204c 4a3470 7458a0 a88cd0','fur'); mat('me2','2a0c40 501870 8030a0 b45cc8 e0a4e8','fur'); mat('me3','120828 241048 401c74 6430a0 9458cc c89cf0','skin'); murci(M,s,'me1','me2','me3',1.2,.4,'mu_ec')
    c=M.bone('ec','b',(0,.12,-.22),Rx(.1)); M.add(c,'mu_ec',Tor((0,0,0),.33,.035),0,e=.65); M.add(c,'tinta',Ell((0,0,0),(.31,.31,.03))); M.add(c,'mu_ec',[Cry((np.sin(a)*.34,np.cos(a)*.34,0),(np.sin(a)*(.46+.05*(i%2)+.02*s.sn(i)),np.cos(a)*(.46+.05*(i%2)+.02*s.sn(i)),0),.035) for i,a in enumerate(np.arange(10)*TAU/10+.1*s.sn(0))],0,e=.6); M.light(c,(0,0,.3),.7,.3*(1+s.gl),AMB)
    for k in (-1,1): a=ala_pts(M,s,k,1.2,.48); M.add(a,'mu_ec',[Dia((k*x,y,.02),(.028,.028,.012)) for x,y in ((.5,.2),(.75,.12),(.95,.22),(.62,-.08),(.3,.02))],0,e=.6)
@modelo('murci_cueva')
def f(M,s):
    mat('mk1','241e20 443a3a 6a5c58 948478 bcae9c e4dac8','fur'); mat('mk2','5a4a3c 8c7860 c0aa88 e8d8b8 fff6e0','fur'); mat('mk3','5c3430 8c5448 b87c68 dca890 f6d4bc','skin'); murci(M,s,'mk1','mk2','mk3',1.02,.52,'tinta',base=.42,colm=.11); M.add('b','mk1',Ell((0,-.06,.02),(.25,.24,.23)),0,.04,14); mech(M,'b','mk2',[((x,.12,.16),(x*1.3,-.06-.04*(i%2),.24)) for i,x in enumerate((-.12,-.04,.04,.12))],.06)   # regordete, casi ciego y orejudo
    M.add('hd','mk3',[Poly([(-.05,-.015),(.05,-.015),(.06,.05),(0,.03),(-.06,.05)],.014,(0,.01,.2),Rx(-.2),None,0,0,.01),Ell((0,-.0,.21),(.045,.03,.025))],.01); M.add('hd','mk1',[Cap((k*.05,.09,.15),(k*.13,.11,.1),.03,.025) for k in (-1,1)])
    for k in (-1,1): M.add('b','oro' if 0 else 'mk3',Ell((k*.1,-.28,.06),(.05,.05,.07)))
@modelo('murci_ceniza')
def f(M,s):
    mat('mz1','141216 28262c 44424a 68666e 94929a c4c2c8','stone'); mat('mz2','3a3438 5e565a 8a8082 b8aeac e0d8d2','fur'); mat('mz3','1e1a1e 383236 565054 7c7678 a8a2a0','skin'); mat('mz4','a82808 f0600c ffa428 ffe88c fffde0','glow'); murci(M,s,'mz1','mz2','mz3',1.18,.34,'mz4')
    for k in (-1,1):   # borde de las alas ardiendo como papel quemado
        a=ala_pts(M,s,k,1.18,.48); L=1.18; P=[(.98,-.05),(.86,.0),(.74,-.3),(.6,-.14),(.44,-.42),(.32,-.2),(.12,-.34)]; M.add(a,'mz4',[Cap((k*L*x0,L*y0,.0),(k*L*x1,L*y1,.0),.02,.02) for (x0,y0),(x1,y1) in zip(P,P[1:])],.01,e=.35); M.add(a,'mz4',[Ell((k*L*x,L*y-.08-.05*s.sn(x*9),-.03),(.02,.025,.02)) for x,y in P[::2]],0,e=.6)
    for i in range(4): t=((s.u if s.a!='idle' else s.u*.5)+i/4)%1; M.add('b','mz1',Ell((.1*np.sin(i*2+t*4),-.3-.42*t,-.16-.2*t),(.09*(1-.7*t),)*3),0,.03,12)
    M.light('b',(0,-.1,.3),.5,.25*(1+s.gl),(255,130,40))
@modelo('murci_hielo')
def f(M,s):
    mat('mh1','142c54 24508a 4a84bc 80b8dc b8e0f2 eefaff','fur'); mat('mh2','8cb0cc bcd8e8 e4f4fa ffffff','fur'); mat('mh3','1c5490 3c8cc8 78c4ec b8e8fc f0fcff','crys'); mat('ojh2','0848a0 1c94f0 a0ecff ffffff','glow'); murci(M,s,'mh1','mh2','mh3',1.15,.36,'ojh2')
    for k in (-1,1): a=ala_pts(M,s,k,1.15,.48); L=1.15; M.add(a,'mh3',[Cry((k*L*x,L*y+.04,.0),(k*L*x*1.0,L*y-h_,.0),.045,m=.3) for x,y,h_ in ((.98,-.05,.2),(.74,-.28,.22),(.44,-.4,.24),(.14,-.32,.16))]); M.add(a,'mh2',[Cry((k*L*.3,L*.42,.0),(k*L*.27,L*.66,-.02),.05),Cry((k*L*.6,L*.4,0),(k*L*.62,L*.55,-.02),.04)])
    M.add('hd','mh3',[Cry((x,.14,-.04),(x*2.2,.36-abs(x),-.12),.04) for x in (-.06,0,.06)]); mech(M,'b','mh2',[((x,.12,.14),(x*1.4,-.08-.05*(i%2),.23)) for i,x in enumerate((-.12,-.04,.04,.12))],.065); M.add('b','mh3',Cry((0,-.26,-.02),(0,-.56,-.12),.07,m=.3))
@modelo('arana_cueva')
def f(M,s):   # lomo de roca con estalagmitas
    mat('ac1','1c1412 382a22 5c483a 846c56 b09880 d8c8b0','chitin'); mat('ac2','2c2824 4c4640 746c62 a09688 ccc4b4 f0ead8','stone'); mat('ac3','8a5c1c c8942c f4cc58 fff0a8 fffce4','crys'); arana(M,s,'ac1',(.34,.28,.38),.18,.4,.5,1.08,.045,(.2,.17,.2)); M.add('b','ac2',[Rock((0,.3,-.38),(.36,.2,.36),None,5),Rock((-.2,.24,-.2),(.18,.14,.18),None,6),Rock((.22,.26,-.52),(.18,.15,.18),None,7)],.02,.012,9)
    [M.add('b','ac2' if i%2 else 'ac3',Cry((x,.38,z),(x*1.35,.38+hh,z-.08),r)) for i,(x,z,hh,r) in enumerate(((0,-.34,.46,.1),(-.16,-.22,.28,.08),(.18,-.28,.34,.085),(-.18,-.52,.32,.085),(.12,-.58,.26,.08),(0,-.12,.2,.06)))]; ojitos(M,'b',[(.07,.09,.51,.045),(.15,.11,.46,.03),(.04,.16,.48,.022),(.11,.17,.44,.018)],'oja'); [M.add('b','colm',Cap((k*.09,-.15,.55),(k*.055,-.29,.6),.03,.005)) for k in (-1,1)]
@modelo('arana_abismo')
def f(M,s):   # abisal: patas de aguja con luz en las puntas y dibujo que brilla
    mat('ab1','04121e 0a2a3c 14485c 247084 4aa0ac 90d4d4','chitin'); mat('ab2','10c0c0 60ffe8 d8fff8 ffffff','glow'); arana(M,s,'ab1',(.33,.38,.4),.3,.46,.62,1.12,.036,(.19,.17,.2)); M.add('b','ab2',[Tor((0,.42,-.38),r_,.018,None,Rx(np.pi/2-.05)) for r_ in ()]+[Ell((np.sin(a)*.275,.3+.29,-.38+np.cos(a)*.335),(.045,.045,.045)) for a in np.arange(8)*TAU/8+.39]+[Dia((0,.7,-.38),(.09,.06,.13))]+[Ell((np.sin(a)*.365,.36,-.38+np.cos(a)*.44),(.035,.05,.035)) for a in np.arange(9)*TAU/9+.35],0,e=.6)
    q=s.wind+.35*s.hit
    for i,(x,z) in enumerate(((.52*1.12,.74),(.8*1.12,.36),(.84*1.12,-.18),(.62*1.12,-.66))):
        for sd in (-1,1): ph=np.pi*((i+(sd>0))%2); lf=max(0,np.sin(s.t+ph))*.13*s.wk; dz=.13*np.cos(s.t+ph)*s.wk; u=q if i==0 else 0; M.add('b','ab2',Ell((sd*(x-.05*u),-.4+lf+.55*u,z+dz+.25*u),(.036,.06,.036)),0,e=.7)
    ojitos(M,'b',[(.07,.08,.49,.055),(.155,.12,.44,.036),(.04,.18,.46,.026),(.11,.19,.42,.022)],'ab2'); [M.add('b','ab2',Cap((k*.09,-.16,.55),(k*.05,-.32,.6),.026,.005),0,e=.35) for k in (-1,1)]; M.light('b',(0,.3,.5),.7,.35*(1+s.gl),TEAL)
@modelo('araña_playa')
def f(M,s):   # lleva una concha de caracola en el lomo
    mat('ap1','5a3c20 8c6438 bc9058 dcb880 f4dcae fff4d8','chitin'); mat('ap2','a86454 d89880 f4c8ac ffe8d4 ffffff','bone'); mat('ap3','c4603c f09058 ffc48c','chitin'); arana(M,s,'ap1',(.24,.2,.26),.14,.36,.4,1.05,.05,(.21,.17,.2))
    for i in range(6): t=i/6; M.add('b','ap2',Ell((.03+.2*t,.24+.3*t,-.34-.12*t),(.33*(1-.82*t),.2*(1-.7*t),.32*(1-.82*t)),None,Rz(-.55)),0,.008,8); M.add('b','ap3',Tor((.03+.2*t+.05,.24+.3*t+.07,-.34-.12*t),.3*(1-.85*t),.022,None,Rz(-.55)@Rx(np.pi/2)))
    [M.add('b','ap2',Cry((.0+np.cos(a)*.28,.3,-.34+np.sin(a)*.28),(.02+np.cos(a)*.44,.4,-.34+np.sin(a)*.42),.05)) for a in (-.6,.4,1.5,2.6,3.7)]; ojitos(M,'b',[(.075,.08,.5,.05),(.155,.1,.45,.03)],'tinta'); [M.add('b','blanco',Ell((k*.07,.1,.54),(.016,.016,.01))) for k in (-1,1)]; [M.add('b','ap3',Cap((k*.09,-.15,.54),(k*.055,-.28,.58),.034,.006)) for k in (-1,1)]
@modelo('trasgo')
def f(M,s):   # trasgo minero: casco con farol, delantal y pico
    T=G.cuerpo(M,s,dict(w=.74,sx=.46,hs=1.95,hy=.7,hz=.1,hip=.38,sp=.45,arm=.78,ls=.8)); mat('tg1','1c3818 34602c 549044 80b860 b4dc88 e4f8c0','skin'); mat('tg2','2c1a10 54341e 845434 b07c50 d8a878','skin'); mat('tg3','2a3850 48607c 7490ac a8c0d0 dcecf4','metal'); mat('tg4','3c2c20 6a5238 98805c c4ac84','cloth'); mat('luzm','f0b030 fff0a0 ffffff','glow')
    M.add('torso','tg4',[Ell((0,.5,0),(.27,.25,.2)),Ell((0,.24,.02),(.25,.22,.2))],.1,.01,9); M.add('torso','tg2',Poly([(-.15,.6),(.15,.6),(.2,.05),(.17,-.14),(-.17,-.14),(-.2,.05)],.03,(0,.02,.2),None,None,-.9)); M.add('torso','tg2',[Cap((k*.13,.6,.16),(k*.15,.72,-.05),.03,.03) for k in (-1,1)]); M.add('torso','oro',[Ell((k*.13,.6,.2),(.025,.025,.02)) for k in (-1,1)]); M.add('torso','cuero',Tor((0,.15,.01),.235,.035,None,Rx(np.pi/2))); M.add('torso','cuero',Box((.19,.1,.13),(.06,.07,.05),.02)); M.add('root','tg4',Ell((0,0,0),(.22,.15,.18)))
    for n,k in (('L',-1),('R',1)): M.add('up'+n,'tg4',[Ell((0,.02,0),(.125,.12,.125)),Cap((0,0,0),(0,-.2,0),.11,.1)],.03,.01,9); M.add('up'+n,'tg1',Cap((0,-.18,0),(0,-.33,0),.08,.07)); M.add('fo'+n,'tg1',Cap((0,0,0),(0,-.28,0),.075,.075)); M.add('fo'+n,'tg2',Cone((0,-.27,0),(0,-.12,0),.1,.09)); G.mano(M,'ha'+n,'tg1',k,1.15); M.add('th'+n,'tg4',Cap((0,.02,0),(0,-.22,0),.125,.1),0,.01,9); G.bota(M,'sn'+n,'tg2',1.15,'cuero')
    G.botas(M,s); M.add('head','tg1',[Ell((0,.1,0),(.19,.17,.17)),Ell((0,.0,.04),(.16,.1,.13))],.06,.008,9); M.add('head','tg1',chain(lambda t:(0,.06-.07*t*t,.15+.17*t),4,.045,.028),.02)
    for k in (-1,1): M.add('head','tg1',Poly([(-.02,-.07),(k*.12,-.04),(k*.34,.12),(k*.1,.09),(-.02,.07)],.02,(k*.16,.09,-.02),Ry(k*.35),None,0,0,.012),0,.006,9); M.add('head','tg2',Poly([(0,-.03),(k*.08,-.02),(k*.22,.07),(k*.07,.05)],.012,(k*.17,.09,.005),Ry(k*.35),None,0,0,.008)); M.add('head','tg1',Cap((k*.03,.13,.17),(k*.13,.16,.12),.026,.02))
    ojos(M,'head',[(.075,.1,.15,.038,.03)],'oja'); [M.add('head','tinta',Ell((k*.075,.098,.178),(.012,.02,.01))) for k in (-1,1)]; a=.2+.4*s.wind+s.hit; M.add('head','boca',Ell((0,-.03-.01*a,.155),(.085,.014+.03*a,.03))); [M.add('head','colm',Cap((x,-.045,.165),(x,.01,.178),.014,.004)) for x in (-.06,.06)]
    M.add('head','tg3',[Ell((0,.2,-.01),(.215,.15,.2))],0,.006,8); M.add('head','tg3',Cone((0,.185,.02),(0,.2,.02),.27,.25)); M.add('head','oro',Tor((0,.29,.17),.06,.02,None,Rx(-.4))); M.add('head','luzm',Ell((0,.29,.18),(.05,.05,.035)),0,e=.75); M.light('head',(0,.28,.4),.6,.5+.3*s.gl,AMB)
    c=G.arma(M,s,'haR'); M.add(c,'madera',Cap((0,-.3,0),(0,.52,0),.033,.038),0,.006,14); M.add(c,'acero',[chain(lambda t:(0,.5+.06*np.cos((t-.5)*2.4)-.05,(t-.5)*.78),7,.03,.03,rf=lambda t:.012+.04*np.sin(np.pi*t)) ]); M.add(c,'tg3',Box((0,.48,0),(.055,.06,.07),.015))
mat('lavam','8a1c08 d8420c ff7a12 ffb52a ffe878 fffde0','glow')
@modelo('golem_magma')
def f(M,s):   # masa de magma con placas de costra; el cráter de la espalda escupe
    T=dict(w=1.12,hip=.42,hy=.66,hz=.3,hs=1.4,arm=1.12,fs=1.35,sx=.52,sp=.3); golem(M,s,T); mat('gm1','8a1c08 c83c0c f07018 ffa42c ffd866 fff8c0','wet'); mat('gm2','120a0c 261618 402628 5e3c3a 86605a b49488','stone')
    M.add('torso','gm1',[Ell((0,.5,-.04),(.5,.42,.42)),Ell((0,.18,.04),(.38,.28,.34))],.14,.02,8,); M.add('root','gm1',Ell((0,-.02,0),(.34,.2,.28)))
    M.add('torso','gm2',[Rock((x,y,z),(r,r*.8,r*.7),None,i) for i,(x,y,z,r) in enumerate(((-.3,.62,.2,.22),(.3,.62,.2,.22),(0,.4,.3,.17),(-.36,.36,.1,.19),(.36,.36,.1,.19),(-.2,.16,.26,.15),(.2,.16,.26,.15),(-.25,.5,-.36,.24),(.25,.5,-.36,.24),(0,.24,-.34,.22)))],0,.012,9)
    M.add('torso','gm2',Cone((0,.74,-.22),(0,1.06,-.3),.32,.16,None,.05,6),0,.03,8); M.add('torso','lavam',Ell((0,1.05,-.3),(.13,.05,.13)),0,e=.7)
    for i in range(5): t=((s.u if s.a!='idle' else s.u)+i/5)%1; M.add('torso','lavam',Ell((.22*np.sin(i*2.5)*t,1.08+(.34+.3*s.gl)*np.sin(t*2.6),-.3+.2*np.cos(i*2.5)*t),(.055*(1.1-t),)*3),0,e=.6)
    for n,k in (('L',-1),('R',1)):
        M.add('sh'+n,'gm2',Rock((k*.03,.02,0),(.23,.2,.23),None,3+k),0,.012,9); M.add('up'+n,'gm1',Cap((0,0,0),(0,-.36,0),.15,.13),0,.015,9); M.add('fo'+n,'gm1',Cap((0,.02,0),(0,-.3,0),.13,.15)); M.add('fo'+n,'gm2',[Rock((k*.05,-.12,.04),(.15,.17,.15),None,8+k)]); M.add('ha'+n,'gm2',Rock((0,-.08,.03),(.19,.17,.19),None,12+k),0,.012,9); dedos(M,'ha'+n,'gm2',k,1.1); M.add('ha'+n,'lavam',[Cap((x,-.02,.19),(x*.6,-.14,.2),.018,.01) for x in (-.07,.05)],0,e=.6); M.add('th'+n,'gm1',Cap((0,0,0),(0,-.22,0),.17,.15)); M.add('sn'+n,'gm2',[Rock((0,-.1,0),(.17,.18,.17),None,15+k),Rock((0,-.28,.07),(.19,.09,.22),None,18+k)],.02,.01,9)
    M.add('head','gm2',[Rock((0,.08,0),(.2,.17,.18),None,7),Cap((-.13,.14,.13),(.13,.14,.13),.05,.05)],.02,.01,9); M.add('head','lavam',[Ell((k*.08,.075,.175),(.045,.03,.03)) for k in (-1,1)],0,e=.85); a=.4*s.wind+s.hit; M.add('head','lavam',Ell((0,-.02,.165),(.09,.018+.035*a,.03)),0,e=.7); M.light('torso',(0,.5,.5),.9,.4*(1+s.gl),(255,130,40))
def ojosala(M,m='oja'):
    for k in (-1,1): M.add('hd',m,Ell((k*.195,.185,.115),(.078,.078,.07)),0,e=.35); M.add('hd','tinta',Ell((k*.2,.185,.18),(.022,.05,.016))); M.add('hd','blanco',Ell((k*.18,.215,.178),(.018,.018,.012)))
def sala(M,s,mt,vi,fu,h=.36,manch=None,**o):   # salamandra baja y larga; devuelve la función de la cola
    cuad(M,s,h,.3,.4); M.add('b',mt,[Ell((0,0,-.28),(.22,.19,.34)),Ell((0,.02,.16),(.25,.22,.34))],.12,.01,9,**o); M.add('b',vi,Ell((0,-.08,.0),(.18,.13,.46)),0,.006,9)
    for sd in (-1,1):
        ph=0 if sd>0 else np.pi; pata(M,s,'b',mt,(sd*.2,-.02,.28),sd*.44,.4,ph,.075,-1,None,None,alza=1.,pz=.07,largo=.12,r2=.055); pata(M,s,'b',mt,(sd*.18,-.02,-.4),sd*.42,-.42,ph+np.pi,.08,1,None,None,pz=.07,largo=.12,r2=.055)
    M.bone('hd','b',(0,.17,.44),Rx(-.12-.25*s.wind+.25*s.hit)@Ry(.08*s.sn(0))*1.3); a=.12+.35*s.wind+.55*s.hit; M.add('hd',mt,[Ell((0,.05,.06),(.27,.17,.26)),Ell((0,.03,.2),(.22,.12,.17))],.06,.008,9,**o)
    j=M.bone('jw','hd',(0,-.04,-.02),Rx(a*.6)); M.add('hd','boca',Ell((0,-.045,.14),(.2,.05,.2))); M.add(j,vi if vi!=fu else mt,[Ell((0,-.05,.1),(.24,.07,.22)),Ell((0,-.045,.22),(.18,.055,.14))],.04,.006,9); [M.add('hd','tinta',Ell((k*.055,.09,.36),(.014,.012,.012))) for k in (-1,1)]
    for k in (-1,1): M.add('hd',mt,Ell((k*.18,.17,.08),(.095,.095,.095)))
    return lambda t:(.32*np.sin(t*2.6)*(1+.25*s.sn(0)),-.02-.18*np.sin(t*1.8),-.95*t+.25*t*t)
@modelo('salamandra',fitdir='left')
def f(M,s):   # negra con manchas naranjas y la punta de la cola encendida
    mat('sg1','420c08 7c1c10 b8381c e46030 fc9858 ffd0a0','scale'); mat('sg2','140c10 2a1c20 443034 645054','skin'); mat('sg3','a85c20 e8a044 fcd880 fff4cc','skin'); tf=sala(M,s,'sg1','sg3','lavam',spots=('sg2',5.5,.26,.5)); P=cola(M,'b','sg1',(0,.02,-.52),tf,10,.16,.05,spots=('sg2',5.5,.26,.5)); fuego(M,s,'b','lavam',P(1),.09,.34,6,.4); M.add('b','sg2',[Ell((k*.13,.17-.012*i,.3-.17*i),(.055,.035,.06)) for i in range(5) for k in (-1,1)]); ojosala(M); M.light('b',tuple(V(*P(1))+V(0,.2,0)),.7,.5*(1+s.gl),(255,130,40))
@modelo('salamandra_v',fitdir='left')
def f(M,s):   # lomo de volcanes que humean
    mat('sv1','240c0c 4c1a18 782c20 a84c30 d47c4c f4b880','scale'); mat('sv2','141014 2a2226 463a3e 6c5c5c 9c8c86','stone'); cr=('lavam',3.6,.06+.03*s.gl,.55); tf=sala(M,s,'sv1','sv1','lavam',crack=cr); cola(M,'b','sv1',(0,.02,-.52),tf,10,.17,.04,crack=cr)
    for i,(z,r,hh) in enumerate(((.22,.15,.24),(-.06,.18,.32),(-.34,.14,.22))): M.add('b','sv2',Cone((0,.12,z),(0,.14+hh,z-.03),r,r*.45,None,.03,6),0,.02,8); M.add('b','lavam',Ell((0,.14+hh,z-.03),(r*.42,.03,r*.42)),0,e=.7); t=(s.u+i/3)%1; M.add('b','sv2',Ell((.05*np.sin(t*6+i),.2+hh+.34*t,z-.08-.1*t),(.05+.05*t,)*3),0,.03,12); t=(t+.5)%1; M.add('b','lavam',Ell((.12*np.sin(i*3+1)*t*2,.2+hh+.3*np.sin(t*2.8),z),(.03,)*3),0,e=.6)
    ojosala(M); M.add('hd','sv2',[Cry((k*.09,.19,-.06),(k*.13,.36,-.2),.05) for k in (-1,1)]+[Cry((0,.2,.06),(0,.34,-.04),.05)]); M.light('b',(0,.4,0),.8,.3*(1+s.gl),(255,120,30))
def llamas(M,s,b,mt,L,r=.06,e=.4):   # L: (origen, punta)
    for i,(p,q) in enumerate(L): p,q=V(*p),V(*q); M.add(b,mt,chain(lambda t:tuple(p+(q-p)*t+V(.035*np.sin(t*5+s.t+i*2)*t,.05*np.sin(t*4+s.t+i)*t,0)),5,r,.008),.01,.01,9,e=e)
@modelo('salamandra_ignea',fitdir='left')
def f(M,s):   # gorguera de llamas en el cuello
    mat('si1','5a1408 9c300c dc5c14 f88c2c ffbc5c ffe8a8','scale'); mat('si2','a86820 e0a840 fcdc80 fff6cc','skin'); tf=sala(M,s,'si1','si2','lavam'); P=cola(M,'b','si1',(0,.02,-.52),tf,10,.16,.035); llamas(M,s,'hd','lavam',[((np.sin(a)*.17,.02+np.cos(a)*.15,-.1),(np.sin(a)*(.44+.05*(i%2)),.04+np.cos(a)*(.4+.05*(i%2)),-.24)) for i,a in enumerate(np.linspace(-2.1,2.1,9))],.075,.38); llamas(M,s,'b','lavam',[(tuple(V(*P(t))+V(0,.06,0)),tuple(V(*P(t))+V(0,.28-.1*t,-.12))) for t in (.1,.3,.5,.7,.9)],.055); M.add('b','si2',[Cap((k*.15,.17,.3-.2*i),(k*.24,.06,.24-.2*i),.025,.012) for k in (-1,1) for i in range(4)]); ojosala(M); M.light('hd',(0,.2,0),.7,.35*(1+s.gl),(255,140,40))
@modelo('salamandra_azul',fitdir='left')
def f(M,s):   # cresta de fuego azul de la cabeza a la cola
    mat('sa1','08163c 102c70 1c4cac 3c7ce0 78b0f8 c8e4ff','scale'); mat('sa2','4c7cb0 88b8dc c4e4f4 ffffff','skin'); mat('sa3','0c4cc0 1c90f8 60ccff c0f4ff ffffff','glow'); tf=sala(M,s,'sa1','sa2','sa3'); P=cola(M,'b','sa1',(0,.02,-.52),tf,10,.16,.035); llamas(M,s,'b','sa3',[((0,.16+.04*np.sin(i),.4-.14*i),(0,.46+.05*(i%2)-.02*i,.24-.16*i)) for i in range(7)]+[(tuple(V(*P(t))+V(0,.06,0)),tuple(V(*P(t))+V(0,.3-.12*t,-.14))) for t in (.1,.26,.42,.58,.74,.9)],.075,.4); llamas(M,s,'hd','sa3',[((k*.13,.12,-.08),(k*.26,.34,-.26)) for k in (-1,1)]+[((0,.14,-.0),(0,.4,-.16))],.065); M.add('b','sa3',[Ell((k*.215,.06,.28-.18*i),(.02,.035,.035)) for k in (-1,1) for i in range(4)],0,e=.6); ojosala(M); M.light('b',(0,.4,0),.9,.35*(1+s.gl),AZU)
def escor(M,s,mt,m2,gem,luz,pin=1.,seg=7,R=.12,**o):   # escorpión con pinzas de dos dedos; devuelve la punta de la cola
    cuerpo(M,s,.4,.25,.3); h,w=s.hit,s.wind; patas(M,s,'b',m2,[((.33,-.05,.12),(.58,.22,.2),(.74,-.38,.26)),((.36,-.05,-.03),(.66,.25,-.06),(.86,-.38,-.1)),((.33,-.05,-.18),(.6,.22,-.32),(.74,-.38,-.48))],.055)
    M.add('b',mt,[Ell((0,.05,-.02),(.36,.21,.4)),Ell((0,.0,-.34),(.27,.17,.22))],.05,.012,8,seam=(0,4.8,0),**o); M.add('b',mt,Ell((0,.05,.32),(.24,.15,.18)),0,.01,9); M.add('b',m2,[Cap((k*.06,-.02,.46),(k*.05,-.13,.54),.045,.02) for k in (-1,1)]); q=np.array([0,.06,-.44]); th=2.6+.12*w; sw=.05*s.sn(0)
    for i in range(seg): L=.235-.008*i; d=np.array([sw*i*.5,np.sin(th),np.cos(th)]); d=d/ln(d); e=q+d*L*(1+.25*h); M.add('b',mt,Ell(tuple((q+e)/2),(R-.009*i,L*.62,R-.009*i),None,look(d)),0,.008,9,**o); M.add('b',m2,Ell(tuple(e),(R*.7-.006*i,)*3)); q=e; th-=(.4+.02*i)*(1+.22*h*(i<4)-.3*h*(i>3)-.15*w)+.03*s.br
    for k in (-1,1):
        c=M.bone(f'g{k}','b',(k*.62,.0+.32*w,.36+.24*h),Ry(-k*(.15+.55*h))@Rx(.95-.6*w+.3*h)@Rz(k*(-.1+.05*s.br))*pin); M.add('b',m2,[Cap((k*.28,.0,.22),(k*.56,.1+.16*w,.2+.08*h),.055,.055),Cap((k*.56,.1+.16*w,.2+.08*h),(k*.62,.02+.3*w,.34+.22*h),.055,.06)],.01); M.add(c,mt,Ell((0,.14,0),(.16,.18,.14)),0,.01,8,**o); op=.16+.5*w-.12*h
        for q_,L,ra in ((1,.34,.095),(-1,.29,.075)): M.add(c,mt,chain(lambda t:(k*q_*(.075+op*.35*t+.07*np.sin(t*2.6)),.24+L*t,.02),6,ra,.012),.03,.006,8,**o)
    return q
@modelo('escorp_abismo')
def f(M,s):   # aguijón que es un señuelo de luz
    mat('eb1','04141e 0a3040 145468 28808e 5cb4b8 a8e4dc','chitin'); mat('eb2','081c28 103848 1e5a68 408c94','chitin'); mat('eb3','10c0c0 60ffe8 d8fff8 ffffff','glow'); q=escor(M,s,'eb1','eb2',None,TEAL,1.2); M.add('b','eb3',Ell(tuple(q+V(0,-.02,.05)),(.13,.14,.13)),0,e=.6); M.add('b','eb2',chain(lambda t:tuple(q+V(0,-.1-.26*t,.05+.14*np.sin(t*2.7)+.1*s.hit*t)),5,.06,.006),.02); M.light('b',tuple(q),.7,.6*(1+s.gl),TEAL)
    M.add('b','eb3',[Ell((k*(.19+.05*np.sin(i)),.235-.022*i,.2-.15*i),(.042,.03,.042)) for k in (-1,1) for i in range(5)]+[Ell((0,.275-.03*i,.12-.16*i),(.035,.025,.05)) for i in range(4)],0,e=.6); ojitos(M,'b',[(.07,.15,.45,.042),(.16,.11,.41,.026)],'eb3'); [M.add(f'g{k}','eb3',Ell((k*.02,.16,.13),(.04,.05,.02)),0,e=.6) for k in (-1,1)]; [M.add('b','eb1',Poly([(0,0),(.16,.1),(.2,-.02),(.14,-.1)],.012,(k*.3,.1,-.02-.18*i),Ry(0 if k>0 else np.pi),None,0,0,.008)) for k in (-1,1) for i in range(2)]
@modelo('escorp_brasa')
def f(M,s):
    mat('eq1','180a0a 341614 58261c 843c24 b86434 e89c58','chitin'); mat('eq2','100a0c 221618 3c282a 604440','chitin'); cr=('lavam',4.2,.06+.03*s.gl,.5); q=escor(M,s,'eq1','eq2',None,AMB,1.2,crack=cr); fuego(M,s,'b','lavam',tuple(q+V(0,.02,.0)),.1,.3,6,.4); M.add('b','lavam',chain(lambda t:tuple(q+V(0,-.02-.34*t,.02+.17*np.sin(t*2.7)+.1*s.hit*t)),6,.085,.008),.02,e=.4); M.light('b',tuple(q),.8,.5*(1+s.gl),(255,130,40)); ojitos(M,'b',[(.07,.15,.45,.036),(.16,.11,.41,.024)],'lavam'); [M.add('b','eq2',Cry((k*x,.2-.04*i,.12-.17*i),(k*x*1.7,.42-.05*i,.0-.19*i),.055)) for k in (-1,1) for i,x in enumerate((.15,.18,.15))]
@modelo('eco_abismo')
def f(M,s):   # voz ahogada: capucha de agua oscura, boca enorme; al atacar lanza anillos de sonido
    mat('ea1','04101c 0c2c40 185068 2c7c90 5cb0b8 a8e8e0','cloth'); mat('ea2','10b0c0 60f0e8 d8fff8 ffffff','glow'); flota(M,s,.52); M.add('b','ea1',[Ell((0,.3,0),(.3,.28,.24)),Cone((0,-.08,0),(0,.3,0),.33,.26)],.12,.02,8); [M.add('b','ea1',chain(lambda t,a=a,i=i:(np.sin(a)*(.24+.12*t+.05*np.sin(t*5+s.t+i)),.06-(.42+.12*(i%2))*t,np.cos(a)*(.2+.08*t)-.12*t),6,.095,.012),.02,.01,9) for i,a in enumerate(np.arange(9)*TAU/9)]
    M.bone('hd','b',(0,.6,.04),Rx(.05-.2*s.wind+.2*s.hit)@Ry(.06*s.sn(0))*1.35); M.add('hd','ea1',[Ell((0,.05,-.04),(.25,.27,.22)),Cap((0,.24,-.08),(.03*s.sn(0),.4,-.24),.1,.015)],.07,.01,8); a=.5+.25*s.sn(0)+.5*s.wind+.7*s.hit; M.add('hd','tinta',Ell((0,.02,.1),(.17,.21,.09))); M.add('hd','ea1',Tor((0,.02,.13),.18,.045,(1,1.2,1) if 0 else None),.0,.01,9); M.add('hd','ea2',[Ell((k*.075,.08,.175),(.042,.036,.02),None,Rz(k*.35)) for k in (-1,1)],0,e=.85); M.add('hd','ea2',Tor((0,-.07,.18),.03+.025*a,.013),0,e=.6)
    r_=max(s.wind*.5,s.hit); [M.add('hd','ea2',Tor((0,-.05,.3+.2*i+.25*s.hit),(.09+.1*i)*(.6+.5*r_),.018),0,e=.6) for i in range(3) if r_>.2]
    for k in (-1,1): o=V(k*.27,.38,.02); e=o+V(k*(.2-.12*s.hit),-.12+.5*s.wind+.06*s.sn(k),.16+.34*s.hit); M.add('b','ea1',[Cap(tuple(o),tuple(e),.09,.1)]+[Cap(tuple(e+V(k*x,-.02,0)),tuple(e+V(k*x*1.4,-.2,-.02)),.04,.008) for x in (-.06,0,.06)],.03,.01,9); M.add('b','ea2',[Cap(tuple(e+V(k*x,.0,.07)),tuple(e+V(k*x*1.4,-.09,.15)),.024,.008) for x in (-.05,0,.05)],0,e=.4)
    M.add('b','ea2',[Ell((x,y,z),(.022,.03,.015)) for x,y,z in ((-.12,.3,.25),(.13,.24,.25),(0,.14,.29),(-.1,.03,.3),(.12,.0,.3))],0,e=.7); M.light('hd',(0,0,.4),.7,.4*(1+s.gl),TEAL)
def f(M,s):   # voz ahogada: cuerpo de agua oscura, boca abierta y anillos de sonido
    mat('ea1','04101c 0a2638 144458 28707e 58a8ac a4e0d8','glass'); mat('ea2','10b0c0 60f0e8 d8fff8 ffffff','glow'); flota(M,s,.46); M.add('b','ea1',[Ell((0,.42,0),(.25,.24,.21)),Ell((0,.16,-.02),(.21,.24,.18))],.12,.02,8); [M.add('b','ea1',chain(lambda t,a=a,i=i:(np.sin(a)*(.16+.1*np.sin(t*3)+.05*np.sin(t*5+s.t+i)),.1-(.46+.12*(i%2))*t,np.cos(a)*(.14+.08*np.sin(t*3))-.1*t),6,.075,.014),.02,.01,9) for i,a in enumerate(np.arange(7)*TAU/7)]
    M.bone('hd','b',(0,.68,.05),Rx(.05-.2*s.wind+.2*s.hit)@Ry(.06*s.sn(0))*1.35); M.add('hd','ea1',[Ell((0,.06,-.02),(.2,.23,.19)),Ell((0,-.08,.02),(.15,.13,.14))],.06,.01,8); a=.5+.25*s.sn(0)+.4*s.wind+.5*s.hit; M.add('hd','tinta',[Ell((0,-.06,.14),(.06,.055+.05*a,.05))]+[Ell((k*.075,.09,.145),(.045,.06,.045)) for k in (-1,1)]); ojos(M,'hd',[(.075,.085,.18,.022,.03)],'ea2',.85); M.add('hd','ea1',[chain(lambda t:(x*(1+.9*t),.2+.16*np.sin(t*2.4),-.06-.3*t+.03*np.sin(t*5+s.t)),5,.06,.01) for x in (-.13,-.045,.045,.13)],.01,.01,9)
    for i in range(3): t=(s.u+i/3)%1; r=.16+.3*t; M.add('hd','ea2',Tor((0,-.06,.24+.34*t+.15*s.hit*t),r*(1+.2*s.gl),.02*(1.15-t),None,I3),0,e=.55)
    for k in (-1,1): o=V(k*.24,.5,0); e=o+V(k*(.16-.1*s.hit),-.1+.5*s.wind+.06*s.sn(k),.18+.34*s.hit); M.add('b','ea1',[Cap(tuple(o),tuple(e),.07,.06)]+[Cap(tuple(e),tuple(e+V(k*x,-.12,.1)),.032,.006) for x in (-.06,0,.06)],.02,.01,9)
    M.add('b','ea2',[Ell((x,y,z),(.022,.022,.015)) for x,y,z in ((-.1,.46,.2),(.12,.4,.19),(0,.3,.21),(-.08,.18,.18),(.09,.14,.17))],0,e=.7); M.light('hd',(0,0,.4),.7,.4*(1+s.gl),TEAL)
@modelo('espiritu_brasa')
def f(M,s):   # calavera de carbón con cuernos dentro de una hoguera, puños y brasas en órbita
    mat('eb4','1c1012 382426 5a4040 846460 b89c90','stone'); mat('eb5','6c0c04 b42c08 e85c10 fc9420 ffc84c fff0a8','glow'); mat('eb6','f09018 ffd050 fff4b0 ffffff','glow'); flota(M,s,.6); llamas(M,s,'b','eb5',[((np.sin(a)*.2,-.06,np.cos(a)*.17-.04),(np.sin(a)*(.3+.05*(i%2)),.52+.12*(i%3),np.cos(a)*.2-.14)) for i,a in enumerate(np.arange(9)*TAU/9)],.13,.16); M.add('b','eb5',[Ell((0,-.02,-.03),(.29,.24,.25)),Cap((0,-.1,-.03),(.05*s.sn(0),-.46,-.12-.12*s.hit),.2,.015)],.1,.02,9,e=.16); llamas(M,s,'b','eb6',[((x,-.1,.17),(x*1.5,.2-abs(x),.23)) for x in (-.22,-.12,.12,.22)],.05,.35)
    M.bone('hd','b',(0,.2,.12),Rx(-.2*s.wind+.2*s.hit)@Ry(.06*s.sn(0))*1.3); a=.03+.05*s.wind+.1*s.hit; M.add('hd','eb4',[Rock((0,.06,0),(.21,.18,.17),None,2),Rock((0,-.08-a*.6,.04),(.13,.075,.12),None,4)],.02,.01,8,crack=('lavam',5,.06+.04*s.gl,.45)); M.add('hd','lavam',Ell((0,-.045-a*.3,.13),(.11,.02+a*.6,.05)),0,e=.75); M.add('hd','lavam',[Poly([(k*.025,.03),(k*.13,.1),(k*.14,.03),(k*.07,-.01)],.03,(0,0,.165)) for k in (-1,1)],0,e=.85); [M.add('hd','eb4',chain(lambda t:(k*(.14+.13*np.sin(t*2.2)),.16+.28*t,-.02-.06*t),6,.06,.01),.01,.01,9) for k in (-1,1)]
    for i in range(5): u=i/5*TAU+(s.t/5 if s.a=='walk' else .2*s.sn(0)); r=.46-.08*s.wind; M.add('b','eb4',Rock((np.sin(u)*r,-.24+.06*np.sin(u*2+s.t),np.cos(u)*r*.9),(.055,.05,.055),None,i+6),0,.0,9,crack=('lavam',9,.1,.5))
    for k in (-1,1): q=V(k*(.48-.14*s.hit),.06+.4*s.wind+.05*s.sn(k),.16+.42*s.hit); M.add('b','eb4',[Rock(tuple(q),(.12,.11,.12),None,20+k)]+[Rock(tuple(q+V(x,-.06,.09)),(.045,.05,.05),None,22+i) for i,x in enumerate((-.06,.0,.06))],.0,.008,9,crack=('lavam',7,.08,.4)); llamas(M,s,'b','eb5',[(tuple(q+V(x,.04,-.05)),tuple(q+V(x*1.5,.27-abs(x),-.12))) for x in (-.06,0,.06)],.05,.25)
    M.light('b',(0,.1,.5),.9,.35*(1+s.gl),(255,130,40))
def f(M,s):   # carbón encendido con rocas en órbita y puños de carbón
    mat('eb4','140c0e 2a1c1c 48302c 704c40 a07860','stone'); flota(M,s,.62); fuego(M,s,'b','lavam',(0,-.05,0),.24,.75,9,.32); M.add('b','eb4',[Rock((0,.12,.04),(.25,.23,.22),None,2),Rock((0,-.1,.02),(.19,.14,.17),None,4)],.02,.012,8,crack=('lavam',4.5,.08+.04*s.gl,.4)); M.add('b','lavam',[Poly([(k*.03,.0),(k*.13,.06),(k*.14,-.0),(k*.06,-.05)],.03,(0,.16,.235)) for k in (-1,1)],0,e=.8); a=.3+.4*s.wind+s.hit; M.add('b','lavam',Poly([(-.12,.0),(-.07,-.03),(-.03,.0),(.02,-.03),(.07,.0),(.12,-.01),(.07,-.05-.05*a),(0,-.06-.06*a),(-.07,-.05-.05*a)],.03,(0,.04,.225)),0,e=.7)
    for i in range(6): a=i/6*TAU+(s.t/6 if s.a=='walk' else .2*s.sn(0)); r=.44+.04*(i%2)-.08*s.wind; M.add('b','eb4',Rock((np.sin(a)*r,-.12+.1*np.sin(a*2+s.t),np.cos(a)*r*.9),(.065,.06,.065),None,i+6)); M.add('b','lavam',Ell((np.sin(a)*r,-.2+.1*np.sin(a*2+s.t),np.cos(a)*r*.9),(.035,.05,.035)),0,e=.6)
    for k in (-1,1): q=V(k*(.46-.14*s.hit),.02+.4*s.wind+.05*s.sn(k),.18+.42*s.hit); M.add('b','eb4',[Rock(tuple(q),(.12,.11,.12),None,20+k)]+[Rock(tuple(q+V(x,-.06,.09)),(.045,.05,.05),None,22+i) for i,x in enumerate((-.06,.0,.06))],.0,.008,9,crack=('lavam',7,.08,.4)); fuego(M,s,'b','lavam',tuple(q+V(0,.04,-.05)),.06,.2,4,.4)
    M.light('b',(0,.2,.4),.9,.4*(1+s.gl),(255,130,40))
@modelo('espiritu_lava')
def f(M,s):   # gota de lava con un ojo enorme y puños de piedra
    mat('el1','7a1408 c03408 f06410 ff9c24 ffd05c fff4b0','wet'); mat('el2','1a1214 342628 544040 7c6258 a89080','stone'); flota(M,s,.56); M.add('b','el1',[Ell((0,.12,0),(.31,.32,.28)),Cap((0,.34,-.02),(.05*s.sn(0),.72,-.1),.19,.02),Cap((0,-.05,-.02),(.06*s.sn(1),-.46,-.12-.15*s.hit),.2,.015)],.1,.012,8); llamas(M,s,'b','lavam',[((np.sin(a)*.24,.16,np.cos(a)*.2),(np.sin(a)*.36,.5+.08*(i%2),np.cos(a)*.26-.05)) for i,a in enumerate((1.2,-1.2,1.9,-1.9,2.7,-2.7))],.09,.35)
    M.add('b','el2',Tor((0,.14,.2),.185,.04,None,Rx(-.08)),0,.012,9); M.add('b','blanco',Ell((0,.14,.2),(.17,.17,.1))); M.add('b','el1',Ell((0,.14,.275),(.09,.1,.05))); M.add('b','tinta',Ell((0,.14,.32),(.035,.065,.02))); M.add('b','blanco',Ell((-.05,.2,.31),(.028,.028,.015))); M.add('b','el2',Cap((-.17,.3-.05*s.hit-.03*s.wind,.22),(.17,.3-.05*s.hit-.03*s.wind,.22),.05,.05),0,.01,9)
    for k in (-1,1): q=V(k*(.52-.16*s.hit),.0+.42*s.wind+.05*s.sn(k),.12+.45*s.hit); M.add('b','el2',[Rock(tuple(q),(.14,.13,.14),None,3+k)]+[Rock(tuple(q+V(x,-.05,.11)),(.05,.06,.05),None,5+i) for i,x in enumerate((-.075,.0,.075))],0,.01,9,crack=('lavam',6,.07,.4))
    for i in range(4): t=(s.u+i/4)%1; M.add('b','el1',Ell((.2*np.sin(i*2.2),-.2-.35*t,.12*np.cos(i*2.2)),(.03,.05,.03))); 
    M.light('b',(0,.2,.5),.8,.35*(1+s.gl),(255,130,40))
@modelo('alma_antigua')
def f(M,s):   # llama morada con máscara de piedra tallada y manos con runas
    mat('aa1','1c0840 3c1478 6830b8 9c60e4 cc9cfc f0dcff','wet'); mat('aa2','44300c 785820 ac8838 d8b860 f4dc98 fff8d8','stone'); mat('aa3','a040f0 e0a8ff ffffff','glow'); flota(M,s,.55); M.add('b','aa1',[Ell((0,.1,-.02),(.3,.3,.26)),Cap((0,-.05,0),(.05*s.sn(0),-.46,-.12-.1*s.hit),.2,.015)],.1,.012,8,e=.1); llamas(M,s,'b','aa1',[((np.sin(a)*.2,.16,np.cos(a)*.17-.05),(np.sin(a)*(.32+.05*(i%2)),.62+.16*(i%3),np.cos(a)*.2-.16)) for i,a in enumerate(np.arange(8)*TAU/8+.4)],.12,.12); llamas(M,s,'b','aa3',[((x,-.12,.2),(x*1.4,.14-abs(x)*.5,.26)) for x in (-.24,.24)],.045,.35)
    M.bone('hd','b',(0,.18,.16),Rx(-.2*s.wind+.2*s.hit)@Ry(.06*s.sn(0))*1.2); M.add('hd','aa2',Poly([(-.17,.2),(0,.26),(.17,.2),(.18,-.0),(.1,-.18),(0,-.24),(-.1,-.18),(-.18,.0)],.035,(0,0,.06),None,None,-1.4,0,.012),0,.008,8); M.add('hd','aa2',[Cap((k*.02,.06,.115),(k*.14,.1,.075),.025,.022) for k in (-1,1)]+[Cap((0,.08,.11),(0,-.05,.125),.022,.032)]); [M.add('hd','tinta',Ell((k*.075,.035,.09),(.045,.028,.03))) for k in (-1,1)]; ojos(M,'hd',[(.075,.035,.115,.026,.014)],'aa3',.9); M.add('hd','tinta',Box((0,-.125,.09),(.055,.018+.012*s.gl,.03),.006)); M.add('hd','aa3',[Cap((0,.15,.115),(0,.22,.105),.012,.012),Cap((-.03,.185,.112),(.03,.185,.112),.01,.01)]+[Cap((k*.14,-.02,.06),(k*.1,-.12,.08),.01,.008) for k in (-1,1)],0,e=.7); [M.add('hd','aa2',Cry((k*.14,.17,.02),(k*.25,.36,-.04),.05)) for k in (-1,1)]
    for k in (-1,1): q=V(k*(.5-.16*s.hit),.02+.42*s.wind+.05*s.sn(k),.16+.42*s.hit); M.add('b','aa2',[Rock(tuple(q),(.12,.11,.1),None,3+k)]+[Rock(tuple(q+V(x,-.09,.07)),(.036,.065,.04),None,5+i) for i,x in enumerate((-.075,-.025,.025,.075))],0,.008,9); M.add('b','aa3',Tor(tuple(q+V(0,.015,.1)),.045,.012),0,e=.7)
    M.light('b',(0,.2,.4),.8,.35*(1+s.gl),PUR)
