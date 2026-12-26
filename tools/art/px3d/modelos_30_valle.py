# Bellwood, 8.53 (solo APK): el Leviacoraza del fondo del lago (jefe, nivel 50) y el Amasijo del pantano (nivel 45), con las fotos de Ventisca. Esculpido.
from comun import *
mat('lvo','1c2418 2e3a26 465638 62744c 829664 a8b888 d0dab4','skin'); mat('lvn','080c10 121a20 1e2a32 2e3e48 445a66 688490','scale'); mat('lvt','140e0a 281c14 3e2e22 584434 766050 9c8874','skin'); mat('lvd','5a4014 9a7424 d0a840 f0d478 fff4c0','horn'); mat('lva','10302c 1e4e46 327266 509a86 80c4a8','wet'); mat('lvj','0a3a7a 1a78c8 58b8f4 c8f0ff ffffff','glow')
@modelo('bw_leviacoraza',size=(230,190),fitdir='left')
def f(M,s):
    w,g=s.wind,s.hit; M.bone('b','w',(0,.86+.025*s.br+.03*abs(s.st)*s.wk+.1*w-.08*g-.06*s.hurt,.3*g-.14*w-.12*s.hurt),Rx(-.04-.16*w+.14*g-.12*s.hurt)@Rz(.03*s.st))
    M.add('b','lvo',[Ell((0,-.1,-.5),(.27,.27,.4)),Ell((0,.02,-.05),(.29,.33,.4)),Ell((0,.16,.3),(.34,.42,.32))],.16,.02,8); M.add('b','lvn',[Ell((0,.12,-.58),(.24,.17,.44)),Ell((0,.27,-.12),(.27,.2,.42)),Ell((0,.44,.16),(.29,.24,.28))],.14,.02,9)
    M.add('b','lvo',[Cap((k*.1*(1+j*.1),.38-.16*j,.6-.02*j),(k*.02,.33-.16*j,.63-.02*j),.028,.02) for j in range(3) for k in (-1,1)],.02)
    # patas largas de garra
    for sd in (-1,1):
        ph=0 if sd>0 else np.pi; pata(M,s,'b','lvo',(sd*.26,.12,.3),sd*.5,.62,ph,.125,-1,'lvn','lvd',alza=.7*(1 if sd>0 else .5),pz=.1,largo=.2,r2=.08); M.add('b','lvn',Ell((sd*.3,.16,.24),(.14,.26,.2)),.0,.015,9)
        pata(M,s,'b','lvo',(sd*.24,-.06,-.5),sd*.44,-.5,ph+np.pi,.12,1,'lvo','lvd',pz=.1,largo=.18,r2=.075); M.add('b','lvn',Ell((sd*.25,.08,-.52),(.14,.17,.2)),0,.015,9)
    # cuello y cabeza con yelmo
    M.bone('nk','b',(0,.42,.38),Rx(.12-.3*w+.42*g+.03*s.sn(0))); M.add('nk','lvo',Cap((0,-.06,-.02),(0,.44,.12),.27,.19),.05,.015,8); M.add('nk','lvn',Cap((0,.0,-.14),(0,.44,-.0),.24,.17),.05,.015,9); M.add('nk','lvo',[Cap((k*.15,.3-.13*j,.23-.05*j),(k*.05,.26-.13*j,.29-.05*j),.018,.014) for j in range(3) for k in (-1,1)])
    M.bone('hd','nk',(0,.56,.16),Rx(.1-.1*w-.1*g)@Ry(.07*s.sn(1)*(s.a=='idle'))*1.18); ab=.12+.5*w+.7*g
    M.add('hd','lvo',[Ell((0,.03,.06),(.23,.21,.25)),Cap((0,-.02,.12),(0,-.08,.4),.17,.1)],.08,.01,9); M.add('hd','lvn',[Ell((0,.17,.0),(.235,.15,.3)),Cap((0,.13,.2),(0,-.0,.46),.14,.085)],.07,.012,9); M.add('hd','lvn',[Ell((0,.25+.1*t,-.16-.36*t),(.21-.14*t,.115-.06*t,.17),None,Rx(-.28)) for t in (0,.25,.5,.75,1)],.06)
    j=M.bone('jw','hd',(0,-.13,.06),Rx(ab*.6)); M.add(j,'lvo',Cap((0,-.03,.02),(0,-.03,.36),.14,.085),.0,.01,9); ab>.2 and M.add(j,'boca',Cap((0,.04,.06),(0,.04,.32),.1,.06))
    for k in (-1,1):
        M.add('hd','tinta',Ell((k*.195,.06,.13),(.055,.098,.098))); M.add('hd','lvj',Ell((k*.222,.06,.138),(.04,.072,.072)),0,e=.12); M.add('hd','tinta',Ell((k*.25,.06,.145),(.015,.03,.03))); M.add('hd','blanco',Ell((k*.258,.085,.165),(.012,.022,.022)))
        M.add('hd','lvd',[Cap((k*x,-.1,z),(k*(x+.015),-.2,z+.02),.034,.012) for x,z in ((.14,.24),(.115,.34),(.07,.43),(.02,.47))]); M.add(j,'lvd',[Cap((k*x,.01,z),(k*(x+.01),.13,z+.02),.034,.01) for x,z in ((.13,.2),(.11,.29),(.065,.37))])
        # trompa de la mejilla: sale, cuelga, sube y acaba en garras; al atacar latiga hacia delante
        o=V(k*.17,-.07,.12); f_=lambda t,k=k:tuple(o+V(k*((.5-.18*w-.22*g)*np.sin(t*2.1)+.05*s.sn(k)*t),-(.44-.5*w-.25*g)*np.sin(t*2.9)*(1-.2*t)+(.04+.6*w)*t*t,(.38+.75*g-.2*w)*t+.12*np.sin(t*4+s.t*(1 if s.a!='walk' else 0))*t)); M.add('hd','lvt',chain(f_,11,.1,.065),.03,.012,14); P=V(*f_(1.)); D=P-V(*f_(.92)); D=D/max(ln(D),1e-3); M.add('hd','lvn',Ell(tuple(P),(.082,.082,.082))); U=np.cross(D,V(0,0,1)); U=U/max(ln(U),1e-3); Q=np.cross(D,U)
        M.add('hd','lvn',[Cap(tuple(P+U*np.cos(a)*.05+Q*np.sin(a)*.05),tuple(P+D*.13+U*np.cos(a)*.075+Q*np.sin(a)*.075),.028,.006) for a in (0,1.57,3.14,4.71)])
    P=cola(M,'b','lvo',(0,-.08,-.82),lambda t:(.3*np.sin(t*2.6+.35*s.sn(0)+.5*s.st*s.wk)*t,-.42*np.sin(t*1.5)+.1*t,-1.15*t+.25*t*t),11,.2,.05,ruga=None) if False else cola(M,'b','lvo',(0,-.08,-.82),lambda t:(.3*np.sin(t*2.6+.35*s.sn(0)+.5*s.st*s.wk)*t,-.42*np.sin(t*1.5)+.1*t,-1.15*t+.25*t*t),11,.2,.05); M.add('b','lvn',[Ell(tuple(V(*P(t))+V(0,.07-.03*t,0)),(.16-.1*t,.11-.05*t,.12)) for t in np.linspace(.0,.95,10)],.05,.01,9)
    M.add('b','lva',[Ell(tuple(V(*P(t))+V(0,.0,-.02)),(.1+.4*np.sin((t-.5)*6.2),.035,.13)) for t in np.linspace(.54,1.,8)]+[Ell(tuple(V(*P(t))+V(0,-.05,-.02)),(.03,.05+.2*np.sin((t-.5)*6.2),.11)) for t in np.linspace(.6,1.,6)]+[Cap(P(1.),tuple(V(*P(1.))+V(0,.03,-.3)),.12,.01)],.04,.008,14); M.light('hd',(0,.1,.5),.3,.25+.7*g,(90,200,255))
mat('amo','1c1e0a 32361a 4a4e26 62663a 7e8250 a0a46c','wet'); mat('amb','6a6a30 98984c c0c070 e0e09c f8f8cc','wet'); mat('ami','4a1c30 7a3850 a85c74 d08a98 f0b8bc ffe0dc','wet'); mat('amj','a83808 f07020 ffa858 ffe0b0','glow')
@modelo('bw_amasijo',size=(128,122))
def f(M,s):   # cuerpo plano y blando con borde pálido, tres ojos naranjas, boca torcida, tripas rosas colgando y brazos de aleta
    w,g=s.wind,s.hit; M.bone('b','w',(0,.72+.03*s.br+.05*abs(s.st)*s.wk+.1*w-.1*g,.24*g-.12*w-.14*s.hurt),Rx(-.05-.2*w+.3*g-.2*s.hurt)@Rz(.07*s.st+.03*s.sn(0)))
    def doble(b,L,k=.06):   # la misma forma dos veces: el borde pálido asoma alrededor
        M.add(b,'amb',[Ell(p,(r[0]+.016,r[1]+.016,max(.02,r[2]*.55)),None,R) for p,r,R in L],k); M.add(b,'amo',[Ell(p,r,None,R) for p,r,R in L],k,.012,10)
    doble('b',[((0,.24,0),(.27,.25,.17),Rz(0)),((0,-.06,0),(.23,.3,.17),Rz(0)),((0,-.32,0),(.29,.17,.15),Rz(0))],.12); [M.add('b','amb',Ell((x,y,.15),(.02,.02,.02))) for x,y in ((.2,.3),(-.21,.14),(.19,-.2),(-.2,-.32),(.24,-.38))]
    for k in (-1,1):   # patas en punta
        ph=0 if k>0 else np.pi; lf=max(0,np.sin(s.t+ph))*.1*s.wk; dz=-.15*np.cos(s.t+ph)*s.wk; c=M.bone(f'p{k}','w',(k*.24,.02+lf,dz+.1*g*k),Rz(k*.24)); M.add(c,'amb',Ell((k*.1,.04,.03),(.18,.045,.11))); M.add(c,'amo',[Cap((0,.42,.0),(k*.06,.06,.0),.17,.075),Ell((k*.08,.065,.04),(.15,.05,.1))],.08,.01,10)
        # brazo de aleta: ancho en el hombro, largo y afilado
        up=.55-1.0*g+.75*w+.12*s.sn(k)+.22*s.st*k*s.wk; a=M.bone(f'a{k}','b',(k*.22,.32,0),Ry(-k*(.1+1.0*g))@Rz(k*up)); T=np.linspace(0,1,8); L=[((k*(.06+.78*t),.13*np.sin(t*2.6)-.42*t*t,.0),(.13-.02*t,.13*(1-t)**.75+.02,.075*(1-.6*t)),Rz(-k*.75*t)) for t in T]; doble(a,L,.05); doble(a,[((k*.2,-.16,-.01),(.075,.17,.045),Rz(k*.35)),((k*.36,-.2,-.01),(.05,.13,.035),Rz(k*.45))],.05)
    M.bone('hd','b',(0,.52,.04),Rx(.1-.2*w+.1*g)@Rz(.1*s.sn(1))*1.15); doble('hd',[((0,.0,-.02),(.12,.14,.11),Rz(0)),((0,.19,.02),(.16,.2,.14),Rz(0))],.08); M.add('hd','amj',[Ell(p,(.03,r,.03)) for p,r in (((-.075,.27,.13),.05),((.0,.33,.125),.045),((.078,.275,.13),.055),((.0,.2,.16),.042))],0,e=.3+.3*g); ab=.03+.05*w+.06*g; M.add('hd','amb',Ell((0,.075,.12),(.115,.045+ab,.05))); M.add('hd','boca',Ell((0,.075,.15),(.09,.02+ab,.035))); M.add('hd','colm',[Cap((x,.1+ab*.6,.175),(x,.07+ab*.3,.18),.014,.005) for x in (-.05,-.015,.02,.055)])
    # tripas
    M.add('b','ami',[Ell((.02*np.sin(j*2.),.3-.085*j,.17+.03*np.sin(j)),(.1+.012*np.sin(j*3),.058,.07),None,Rz(.25*np.cos(j*2))) for j in range(7)],.012,.006,16); M.add('b','ami',[p for i,x in enumerate((-.1,-.05,0,.05,.1)) for p in chain(lambda t,i=i,x=x:(x*(1+.7*t)+.05*np.sin(t*4+i*2+s.t)*t,-.26-(.24+.05*(i%2))*t,.18+.06*np.sin(t*3)+.06*s.st*t*s.wk+.14*g*t),4,.036,.012)],.01)
