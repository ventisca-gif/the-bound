from comun import *
def morro(M,b,mt,L=.3,r=(.17,.11),y=0,z=.12,ab=0,nar='tinta',ma=None,dien=None,k=.05,cr=(.22,.2,.22),cc=(0,.04,0),**o):   # cráneo + hocico + mandíbula que se abre
    M.add(b,mt,[Ell(cc,cr),Cap((0,y,z),(0,y-.03,z+L),r[0]*.95,r[1])],k,.01,9,**o); j=M.bone('jw'+b,b,(0,y-.08,z-.02),Rx(ab*.55)); M.add(j,ma or mt,Cap((0,-.02,.02),(0,-.02,L*.92),r[0]*.6,r[1]*.55)); nar and M.add(b,nar,Ell((0,y+.03,z+L+r[1]*.75),(r[1]*.5,r[1]*.4,.04)))
    if ab>.15: M.add(j,'boca',Cap((0,.03,.04),(0,.03,L*.8),r[0]*.45,r[1]*.4))
    if dien: [(M.add(b,dien,Cap((x,y-.05,z+L-.0),(x,y-.17,z+L+.01),.026,.006)),M.add(j,dien,Cap((x*.8,.01,L*.85),(x*.8,.1,L*.86),.02,.005))) for x in (-r[1]*.6,r[1]*.6)]
    return j
@modelo('colmillo',fitdir='left')
def f(M,s):
    mat('pelo','1e100e 38201a 573326 7a4a34 9a664a bf8e6c e4c09c','fur'); mat('crin','2c2a34 4a4854 6e6c78 9692a0 bcb8c0 dedce0 f8f6f4','stone'); cuad(M,s,.56,.3,.45); M.add('b','pelo',[Ell((0,.0,-.3),(.32,.33,.38)),Ell((0,.06,.14),(.37,.4,.4))],.12,.035,14); cuatro(M,s,'pelo',.25,.26,-.42,r=.1,pie='crin',alza=.6,pz=.12,largo=.09)
    M.bone('hd','b',(0,-.02,.52),Rx(.12+.35*s.wind-.45*s.hit+.03*s.br)); M.add('hd','pelo',[Ell((0,.02,.0),(.29,.29,.28)),Cap((0,-.06,.1),(0,-.14,.36),.19,.13)],.08,.02,14); M.add('hd','crin',Ell((0,-.13,.47),(.12,.1,.05))); [M.add('hd','tinta',Ell((x,-.12,.52),(.022,.03,.02))) for x in (-.05,.05)]
    for k in (-1,1): M.add('hd','colm',chain(lambda t:(k*(.14+.2*np.sin(t*2.2)),-.2+.5*t**1.5,.34+.24*np.sin(t*2.6)),6,.065,.012),.01); M.add('hd','colm',Cap((k*.13,-.12,.28),(k*.27,.02,.36),.04,.01)); M.add('hd','pelo',Cry((k*.18,.22,-.05),(k*.3,.46,-.1),.09)); 
    ojos(M,'hd',[(.17,.07,.22,.045,.035)],'oja')
    picos(M,'b','crin',[((0,.3,.42),(0,.74,.34),.15),((0,.34,.18),(0,.88,.02),.17),((0,.3,-.08),(0,.78,-.28),.16),((0,.24,-.34),(0,.6,-.56),.14),((.18,.26,.3),(.32,.6,.2),.12),((-.18,.26,.3),(-.32,.6,.2),.12),((.2,.24,.02),(.34,.54,-.14),.12),((-.2,.24,.02),(-.34,.54,-.14),.12)]); M.add('hd','crin',[Cry((x,.2,-.02),(x*1.3,.5,-.1),.12) for x in (-.09,.09)])
    P=cola(M,'b','pelo',(0,.12,-.64),lambda t:(.1*s.sn(0)*t,-.12*t+.1*np.sin(t*3),-.24*t),5,.05,.035); M.add('b','crin',Ell(P(1),(.07,.12,.08)),0,.03,12)
@modelo('lobo_glacial',fitdir='left')
def f(M,s):
    mat('loboh','2e3356 4c5480 727cab 9aa6cc c2cce4 e2eaf6 ffffff','fur'); mat('hielo','12305a 1f5490 3a84c8 66b2ea a0daf8 d8f4ff ffffff','crys'); cuad(M,s,.58,.35,.5); M.add('b','loboh',[Ell((0,0,-.3),(.22,.23,.32)),Ell((0,.02,.18),(.26,.3,.34)),Ell((0,.08,.4),(.2,.24,.2))],.12,.03,13); cuatro(M,s,'loboh',.18,.32,-.42,r=.085,alza=1,gar='hielo',pz=.09)
    M.bone('hd','b',(0,.22,.62),Rx(.1-.2*s.wind+.15*s.hit)@Ry(.08*s.sn(0))*1.12); morro(M,'hd','loboh',.24,(.14,.085),-.03,.1,s.wind+.8*s.hit,dien='colm',cr=(.2,.18,.2)); ojos(M,'hd',[(.105,.07,.165,.045,.028)],'ojg'); [M.add('hd','loboh',Cry((k*.12,.14,-.04),(k*.17,.36,-.08),.075)) for k in (-1,1)]
    picos(M,'b','hielo',[((0,.24,.42),(0,.6,.28),.1),((0,.24,.2),(0,.72,-.0),.12),((0,.2,-.04),(0,.66,-.26),.12),((0,.18,-.28),(0,.54,-.52),.1)]+[((k*.15,.2,z),(k*.36,.5,z-.2),.095) for k in (-1,1) for z in (.34,.12,-.12)])
    P=cola(M,'b','loboh',(0,.1,-.58),lambda t:(.16*s.sn(0)*t,-.1*t+.22*t*t,-.55*t),6,.09,.08); picos(M,'b','hielo',[(P(.5),tuple(V(*P(.5))+V(0,.3,-.26)),.09),(P(.8),tuple(V(*P(.8))+V(0,.2,-.34)),.1),(P(1),tuple(V(*P(1))+V(0,-.02,-.4)),.1)])
@modelo('ix_jaguar',fitdir='left')
def f(M,s):
    mat('jag','0c0a18 1a152e 2c2248 443468 624c8c 8c74b4 c2aede','fur'); mat('amatc','2a1a5a 4c34a0 7c62dc ae9cf8 dcd6ff ffffff','crys'); mat('mancha','5a3a9a'); cuad(M,s,.52,.4,.6); M.add('b','jag',[Ell((0,.02,-.32),(.24,.24,.3)),Ell((0,-.02,-.02),(.21,.2,.3)),Ell((0,.04,.28),(.26,.28,.28))],.12,.012,9,spots=('mancha',7,.27,.5)); cuatro(M,s,'jag',.19,.32,-.4,r=.095,alza=1.2,gar='colm',pz=.1,largo=.15)
    M.bone('hd','b',(0,.12,.6),Rx(.05-.25*s.wind+.2*s.hit)*1.15); morro(M,'hd','jag',.12,(.14,.1),-.04,.1,s.wind+s.hit,dien='colm',cr=(.2,.18,.19)); ojos(M,'hd',[(.1,.055,.17,.055,.035)],'ojv'); [M.add('hd','jag',Ell((k*.14,.17,-.03),(.06,.07,.04))) for k in (-1,1)]
    picos(M,'b','amatc',[((0,.24,.26),(0,.58,.1),.11),((.14,.2,.12),(.24,.56,-.06),.1),((-.14,.2,.12),(-.24,.56,-.06),.1),((0,.18,-.08),(0,.56,-.3),.12),((.12,.18,-.3),(.2,.44,-.5),.09),((-.12,.18,-.3),(-.2,.44,-.5),.09)])
    cola(M,'b','jag',(0,.12,-.56),lambda t:(.22*np.sin(t*3+s.t)*t,.1*t+.35*t*t,-.6*np.sin(t*1.7)),9,.07,.05)
@modelo('salamandra_madre',fitdir='left')
def f(M,s):
    mat('salam','160c12 2c161a 48262a 6a3a3a 8e5650 b87e6c e6b898','scale'); mat('lava','8a1c08 d8420c ff7a12 ffb52a ffe878 fffde0','glow'); cr=('lava',3.4,.06+.03*s.gl,.55); cuad(M,s,.36,.3,.4); M.add('b','salam',[Ell((0,0,-.28),(.27,.23,.36)),Ell((0,.03,.2),(.3,.26,.36))],.1,.012,9,crack=cr)
    for sd in (-1,1):
        ph=0 if sd>0 else np.pi; pata(M,s,'b','salam',(sd*.24,-.02,.3),sd*.46,.42,ph,.095,-1,None,'colm',alza=1.,pz=.09,largo=.16); pata(M,s,'b','salam',(sd*.22,-.02,-.4),sd*.46,-.4,ph+np.pi,.1,1,None,'colm',pz=.09,largo=.16)
    M.bone('hd','b',(0,.1,.58),Rx(.02-.3*s.wind+.2*s.hit)*1.1); j=morro(M,'hd','salam',.26,(.2,.14),-.01,.08,.3+s.wind+s.hit,None,cr=(.24,.19,.24),crack=('lava',5,.05,.45)); M.add(j,'lava',Cap((0,.05,.06),(0,.05,.2),.09,.07),0,e=.7); ojo(M,'hd',.17,.11,.14,.055,'oja','blanco')
    ph=.05*s.sn(0); aleta=lambda P,N,h0: [M.add('b','lava',Poly([(-.13,-.04),(-.05,h),(.13,-.04)],.02,P(t),look((0,1,0),(1,0,0))@I3 if 0 else Ry(-np.pi/2)),0,e=.42+.1*(i%2)) for i,t in enumerate(np.linspace(0,1,N)) for h in (h0*(1-.4*abs(t-.4)),)]
    aleta(lambda t:(0,.22+.06*np.sin(t*3),.4-.95*t),7,.34)
    tf=lambda t:(.3*np.sin(t*2.6)*(1+.2*s.sn(0)),-.02-.2*np.sin(t*1.8),-.95*t+.25*t*t); P=cola(M,'b','salam',(0,.02,-.52),tf,10,.19,.04,crack=cr); [M.add('b','lava',Cry(tuple(V(*P(t))+V(0,.08,0)),tuple(V(*P(t))+V(0,.3-.14*t,-.12)),.07),0,e=.45) for t in (.12,.3,.48,.66,.84)]; M.light('b',(0,.4,0),.9,.35*(1+s.gl),(255,120,30))
@modelo('ajolote_ancestral',fitdir='left')
def f(M,s):
    mat('ajo','3c2a66 5c4490 8264b8 a68ad4 c4aeea dfd0fa f8f0ff','skin'); mat('bran','6a1c4a a03468 d05c8c f08cb0 ffc0d4','wet'); mat('orla','c8603a'); cuad(M,s,.44,.3,.35); M.add('b','ajo',[Ell((0,0,-.28),(.27,.25,.34)),Ell((0,.04,.16),(.32,.32,.32))],.12,0,9,spots=('orla',6,.24,.35)); cuatro(M,s,'ajo',.27,.26,-.38,r=.1,alza=.8,pz=.09,largo=.13,gar='ajo',ex=1.2)
    M.bone('hd','b',(0,.3,.42),Rx(-.04-.15*s.wind+.2*s.hit)@Rz(.04*s.sn(0))*1.05); M.add('hd','ajo',[Ell((0,.08,.08),(.42,.31,.34)),Ell((0,-.02,.2),(.34,.2,.28))],.08); ojo(M,'hd',.25,.1,.36,.06)
    if s.hit>.5: M.add('hd','boca',Ell((0,-.04,.44),(.14,.1,.06)))
    else: M.add('hd','tinta',[Cap((-.14,.0,.45),(-.05,-.045,.475),.014,.014),Cap((-.05,-.045,.475),(.05,-.045,.475),.014,.014),Cap((.05,-.045,.475),(.14,.0,.45),.014,.014)])
    for k in (-1,1):
        for i,a in enumerate((.75,.2,-.35)):
            fl=.1*s.sn(i); d=V(k*np.cos(a+fl),np.sin(a+fl),-.25); o=V(k*.34,.12+.1*np.sin(a),-.04); L=.46-.05*i; M.add('hd','bran',Cap(tuple(o),tuple(o+d*L),.045,.022)); [M.add('hd','bran',Cap(tuple(o+d*L*t),tuple(o+d*L*(t+.16)+q*V(-d[1],d[0],0)*k*.12),.032,.012)) for t in (.3,.5,.7,.88) for q in (-1,1)]
    corona(M,'hd',.37,.2,'amat',z=.04,h=.2); tf=lambda t:(.12*s.sn(0)*t,-.05+.62*t*t,-.75*np.sin(t*1.9)); P=cola(M,'b','ajo',(0,.02,-.5),tf,9,.16,.05,spots=('orla',6,.24,.4)); M.add('b','bran',[Cap(tuple(V(*P(i/8))+V(0,.1*(1-i/9),-.12)),tuple(V(*P((i+1)/8))+V(0,.1*(1-i/9),-.12)),.045,.045) for i in range(1,8)],.02)
@modelo('lagarto_espiral',fitdir='left')
def f(M,s):
    mat('lagv','0a2632 124450 1e6a6c 34968a 5cbea6 9ce2c4 dcfae6','scale'); mat('marc','18a8a0 50e8d0 c0fff0 ffffff','glow'); mat('puac','4a7aa8 78b0d4 b0e0f0 e4fcff','crys'); cuad(M,s,.44,.3,.4); M.add('b','lagv',[Ell((0,0,-.26),(.23,.22,.3)),Ell((0,.02,.18),(.25,.25,.3))],.1,.01,9); cuatro(M,s,'lagv',.24,.26,-.36,r=.09,alza=1,gar='colm',ex=1.25,pz=.09)
    for k in (-1,1): M.add('b','marc',chain(lambda t:(k*(.245-.02*t),.02+np.sin(t*9)*.13*(1-t*.75),.2+np.cos(t*9)*.13*(1-t*.75)),10,.018,.016),0,e=.55); M.add('b','marc',chain(lambda t:(k*.23,.02+np.sin(t*8)*.1*(1-t*.75),-.28+np.cos(t*8)*.1*(1-t*.75)),9,.018,.014),0,e=.5)
    M.bone('hd','b',(0,.24,.5),Rx(-.2*s.wind+.2*s.hit)*1.15); morro(M,'hd','lagv',.2,(.15,.11),-.02,.08,s.wind+s.hit,None,cr=(.2,.17,.2)); ojos(M,'hd',[(.13,.07,.13,.045,.035)],'oja'); picos(M,'hd','puac',[((k*.1,.12,-.06),(k*.26,.3,-.3),.05) for k in (-1,1)]+[((0,.16,0),(0,.36,-.14),.05)]); picos(M,'b','puac',[((0,.22,z),(0,.44,z-.14),.06) for z in (.34,.16,-.02,-.2,-.38)])
    sp=lambda t:(.03*s.sn(0),.1+.36*(1-np.cos(t*5.2*(1)))*(1-.45*t)+.12*t,-.42*np.sin(t*5.2)*(1-.5*t)-.32*min(1,t*3)); cola(M,'b','lagv',(0,-.02,-.4),sp,18,.13,.03)
def grifo(M,s,mt,pl,al,al2,cor=False,L=1.05):
    cuad(M,s,.62,.45,.45); M.add('b',mt,[Ell((0,-.02,-.3),(.25,.25,.33)),Ell((0,.02,.14),(.27,.3,.34))],.12,.02,12); M.add('b',pl,[Ell((0,.12,.34),(.28,.3,.24)),Ell((0,.3,.42),(.22,.24,.2)),Ell((0,-.06,.4),(.2,.2,.16))],.08,.04,11)
    for sd in (-1,1):
        ph=0 if sd>0 else np.pi; pata(M,s,'b','picoo',(sd*.2,-.08,.34),sd*.23,.4,ph,.08,-1,None,'garra',alza=1.2*(1 if sd>0 else .6),pz=.09,largo=.17); M.add('b',mt,Ell((sd*.2,-.1,.32),(.12,.17,.14)),0,.02,12); pata(M,s,'b',mt,(sd*.2,-.02,-.4),sd*.24,-.42,ph+np.pi,.12,1,None,'garra',pz=.1,largo=.16)
    M.bone('hd','b',(0,.52,.5),Rx(-.25*s.wind+.35*s.hit)@Ry(.06*s.sn(0))*1.15); M.add('hd',pl,[Ell((0,.06,0),(.21,.21,.22)),Ell((0,-.1,-.06),(.23,.18,.2))],.08,.03,12); M.add('hd','picoo',chain(lambda t:(0,.05+.05*np.sin(t*2)-.24*t**2.4,.14+.3*np.sin(t*1.75)),6,.115,.025),.02); M.add('hd','picoo',Cap((0,-.06,.14),(0,-.09-.06*(s.wind+s.hit),.3),.07,.03))
    for k in (-1,1): M.add('hd','tinta',Cap((k*.1,.15,.2),(k*.2,.12,.08),.028,.02)); M.add('hd','oja',Ell((k*.145,.085,.15),(.045,.036,.04)),0,e=.65); M.add('hd','tinta',Ell((k*.15,.085,.185),(.015,.025,.02)))
    if cor: corona(M,'hd',.24,.15,'amat',z=-.02,h=.16)
    else: [M.add('hd',al,Cry((k*.11,.18,-.06),(k*.18,.4,-.16),.07)) for k in (-1,1)]
    for k in (-1,1): ala(M,s,k,(k*.18,.22,.0),al,al2,L,8,base=.45,swp=.75,w=.085,at=.75,ah=-1.4)
    P=cola(M,'b',mt,(0,.06,-.58),lambda t:(.16*s.sn(0)*t,-.3*np.sin(t*3.6)*.6+.1*t,-.62*t),9,.05,.035); M.add('b',al,Ell(P(1),(.08,.08,.13)),0,.04,12)
mat('picoo','4a2410 80481a b8781e e8ac34 fcd864 fff4b8','horn')
@modelo('rey_grifo_aurion',fitdir='left')
def f(M,s): mat('leon','3a1c10 5e341a 8a5428 b0763a cc9850 e6c07c fae6b4','fur'); mat('plumb','5e4a4c 8c7468 bca48a dcc8a8 f2e6cc fffaec ffffff','feather'); mat('plumc','241a24 40303a 624c50 8c7270 b89c90 dcc8b4','feather'); grifo(M,s,'leon','plumb','plumc','plumb',True)
@modelo('grifo_joven',fitdir='left')
def f(M,s): mat('leonj','30160e 522c18 7c4824 a26834 c28a4a e0b276 f8dcae','fur'); mat('plumb','5e4a4c 8c7468 bca48a dcc8a8 f2e6cc fffaec ffffff','feather'); mat('plumg','3a2c34 5a464c 7e686a a68e8a ccb6ac ecdccc','feather'); grifo(M,s,'leonj','plumb','plumg','plumb',False,.95)
def dragon(M,s,mt,vi,me,hu,cu,ojo_,k1=1.,cuello=.55):
    cuad(M,s,.66,.35,.35); M.add('b',mt,[Ell((0,-.04,-.26),(.3,.29,.36)),Ell((0,.04,.16),(.29,.33,.32))],.12,.012,9)
    for sd in (-1,1):
        ph=0 if sd>0 else np.pi; pata(M,s,'b',mt,(sd*.23,-.04,.26),sd*.28,.34,ph,.1,-1,None,'colm',alza=1.2*(1 if sd>0 else .5),pz=.1,largo=.17); M.add('b',mt,Ell((sd*.22,-.08,-.34),(.17,.24,.22))); pata(M,s,'b',mt,(sd*.24,-.12,-.32),sd*.32,-.3,ph+np.pi,.12,1,None,'colm',pz=.11,largo=.19)
    q=.16*s.wind; nk=lambda t:V(0,.14+cuello*np.sin(t*1.5)+.12*s.wind*t-.2*s.hit*t,.3+.34*np.sin(t*2.7)*(1-.0*t)*.75-.12*t-q*t+.35*s.hit*t); M.add('b',mt,chain(nk,9,.22,.125),.03,.01,9)
    M.add('b',vi,[Ell(tuple(nk(t)+V(0,-.03,.125-.05*t)),(.145-.05*t,.05,.1)) for t in np.linspace(0,.86,8)]+[Ell((0,-.02-.1*i,.42-.03*i*i),(.17,.065,.09)) for i in range(3)],0); M.bone('hd','b',tuple(nk(1.)+V(0,.03,.05)),Rx(.08-.2*s.wind+.15*s.hit)@Ry(.06*s.sn(0))*1.15*k1); j=morro(M,'hd',mt,.26,(.14,.1),-.02,.08,.12+s.wind*.6+1.1*s.hit,None,dien='colm',cr=(.18,.16,.2)); ojos(M,'hd',[(.13,.07,.13,.045,.03)],ojo_); [M.add('hd',mt,Cap((k*.08,.15,.17),(k*.17,.13,.0),.035,.03)) for k in (-1,1)]
    for k in (-1,1): M.add('hd',cu,chain(lambda t:(k*(.09+.1*t),.12+.2*t,-.08-.3*t+.05*np.sin(t*3)),5,.048,.008),.01); M.add('hd',cu,Cap((k*.16,.0,-.08),(k*.26,.02,-.26),.034,.006)); membrana(M,s,k,(k*.18,.24,.06),me,hu,1.25*k1,base=.25,swp=.62)
    picos(M,'b',cu,[(tuple(nk(t)+V(0,.06,-.12)),tuple(nk(t)+V(0,.16,-.26)),.04) for t in (.25,.45,.65,.85)]+[((0,.26,z),(0,.42,z-.12),.05) for z in (-.02,-.2,-.38)])
    P=cola(M,'b',mt,(0,-.1,-.5),lambda t:(.55*np.sin(t*2.2)*(1+.12*s.sn(0)),-.4*np.sin(t*1.6),-.62*np.sin(t*2.)),12,.2,.03); M.add('b',cu,Cry(P(.98),tuple(V(*P(1))+V(.12,.1,.12)),.07)); return j
@modelo('ignaroth',fitdir='left')
def f(M,s):
    mat('drag','2c0812 56101c 8a1c20 ba3026 dc5434 f48a58 ffc898','scale'); mat('vienc','6a3a28 a06e42 cca066 ecca90 fce8bc fffae0','horn'); mat('memb','260812 4a0e1c 741a24 9a2a2a be4636 e07450','skin'); j=dragon(M,s,'drag','vienc','memb','drag','colm','oja')
    if s.hit>.4: mat('fuego','d8420c ff7a12 ffb52a ffe878 fffde0','glow'); M.add('hd','fuego',[Ell((0,-.12-.02*i,.42+.13*i),(.06+.035*i,.05+.03*i,.1)) for i in range(4)],.05,.05,9,e=.75); M.light('hd',(0,-.1,.8),1.,.9,(255,140,40))
@modelo('draco_alado',fitdir='left')
def f(M,s): mat('draz','141c40 243264 3c5090 5a74b8 8099d6 aec2ec e6f0ff','scale'); mat('vienz','5c6a90 8c9cc0 b8c8e0 dee8f6 ffffff','horn'); mat('membz','1c2650 304280 4c66ac 7490d0 a4bcea d4e2fc','skin'); dragon(M,s,'draz','vienz','membz','draz','vienz','oja',1.1,.45)
