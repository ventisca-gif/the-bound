from comun import *
mat('piel','5a2c2a 8a4c40 c07c62 e8aa88 fcd0ac ffe8d0','skin'); mat('picob','3a2410 7a5018 c08a28 ecbc44 ffe490','horn')
def vuelo(M,s,h=.9,z=.5,rear=.3): return M.bone('b','w',(0,h+.05*s.sn(0)+.12*s.wind-.18*s.hit,z*s.hit-.14*s.wind-.1*s.hurt),Rx(-rear*s.wind+.4*s.hit-.2*s.hurt)@Rz(.04*s.sn(0)))
def garras(M,s,b,L,mt='picob',r=.035,cuelga=True):   # patas de ave colgando con tres dedos
    for k in (-1,1):
        x,y,z=L; sw=.15*s.sn(k)*s.wk+.7*s.hit; E=V(k*x,y-.3+.1*s.hit,z-.12+.4*s.hit); M.add(b,mt,Cap((k*x,y,z),tuple(E),r*1.3,r)); [M.add(b,mt,Cap(tuple(E),tuple(E+V(a,-.09,.1*c)),r*.9,.008)) for a,c in ((-.07,1),(0,1.4),(.07,1),(0,-.9))]
def ave(M,s,mt,vi,al,al2,pico,ojm='oja',L=.95,cres=None,pl=.2,garra='picob',w=.08,swp=.5):   # rapaz en vuelo
    vuelo(M,s); c=M.bone('c','b',(0,0,0),Rx(.35)); M.add(c,mt,[Ell((0,0,0),(.21,.24,.34)),Ell((0,.05,.2),(.19,.2,.2))],.1,.025,12); vi and M.add(c,vi,Ell((0,-.08,.12),(.16,.18,.26)),0,.02,12)
    M.bone('hd','b',(0,.2,.34),Rx(.1-.25*s.wind+.1*s.hit)@Ry(.06*s.sn(0))*1.2); M.add('hd',mt,[Ell((0,.02,0),(.155,.15,.17)),Ell((0,-.08,-.08),(.15,.14,.15))],.06,.02,12); M.add('hd',pico,chain(lambda t:(0,.03-.17*t**2.2,.12+.24*np.sin(t*1.7)),5,.075,.012),.01); ojos(M,'hd',[(.1,.05,.115,.036,.03)],ojm); [M.add('hd','tinta',Cap((k*.06,.1,.14),(k*.14,.08,.06),.02,.015)) for k in (-1,1)]
    if cres: [M.add('hd',cres,Cry((x,.1,-.06),(x*2.2,.26-abs(x),-.34),.05)) for x in (-.09,0,.09)]
    for k in (-1,1): ala(M,s,k,(k*.13,.1,.06),al,al2,L,8,base=.2,swp=swp,w=w,at=.55,ah=-1.5,am=.4)
    for i,a in enumerate((-.45,-.2,0,.2,.45)): R=Ry(a*.9)@Rx(-.1); M.add(c,al if i%2 else (al2 or al),Ell(tuple(V(0,-.02,-.32)+R@V(0,0,-.24)),(.06,.025,.3),None,R))
    garras(M,s,'b',(.1,-.16,.02),garra)
@modelo('halcon_tormenta',fitdir='left')
def f(M,s):
    mat('halc','120e22 241c3e 3a2e5c 544680 7464a0 a094c4 d4cce8','feather'); mat('rayo','c8780a ffb81c ffe870 ffffe0','glow'); mat('halo','6a3c14 a8641c e09a2c fcd05a fff0a8','feather'); ave(M,s,'halc',None,'halc','halo','picob','ojr',1.05,'halc',swp=.65)
    if s.hit>.3 or s.wind>.8 or s.i%4==1: M.add('b','rayo',[Cap((k*.5,.5,.1),(k*.62,.34,.14),.022,.018) for k in (-1,1)]+[Cap((k*.62,.34,.14),(k*.54,.28,.14),.018,.018) for k in (-1,1)]+[Cap((k*.54,.28,.14),(k*.7,.06,.18),.018,.006) for k in (-1,1)],0,e=.8); M.light('b',(0,.2,.2),.8,.5,(255,220,90))
@modelo('colibri_trueno',fitdir='left')
def f(M,s):
    mat('coli','5a3008 9a5c0c d8921a fcc83c ffe97c fffbd0','feather'); mat('colia','2c2636 4c4458 746a80 a098aa ccc6d2 f2eef4','feather'); mat('rayo','c8780a ffb81c ffe870 ffffe0','glow'); vuelo(M,s,.95,.7); c=M.bone('c','b',(0,0,0),Rx(-.55)); M.add(c,'coli',[Ell((0,0,0),(.2,.21,.33)),Ell((0,.04,.18),(.17,.18,.2))],.1,.02,12)
    M.bone('hd','b',(0,.28,.24),Rx(.1+.2*s.hit)*1.25); M.add('hd','coli',Ell((0,0,0),(.16,.155,.17)),0,.015,12); M.add('hd','tinta',Cap((0,-.01,.13),(0,-.04,.58),.035,.008)); ojo(M,'hd',.11,.03,.09,.04); [M.add('hd','coli',Cry((0,.1,-.04-.07*i),(0,.3-.05*i,-.2-.1*i),.045)) for i in range(3)]
    for k in (-1,1): ala(M,s,k,(k*.13,.12,.02),'colia','coli',.85,7,base=.3,swp=.4,w=.09,at=.6,ah=-.9,am=.55,vel=2)
    [M.add(c,'colia' if i%2 else 'coli',Ell((a*.35,.02,-.46),(.05,.022,.24),None,Ry(-a*1.4))) for i,a in enumerate((-.4,-.15,.15,.4))]; q=s.i%2*.12
    for k in (-1,1): M.add('b','rayo',[Cap((k*.62,-.1-q,.0),(k*.82,-.2-q,.02),.026,.022),Cap((k*.82,-.2-q,.02),(k*.7,-.28-q,.02),.022,.022),Cap((k*.7,-.28-q,.02),(k*.94,-.44-q,.03),.022,.006)],0,e=.8)
    M.light('b',(0,-.1,.3),.7,.3+.4*s.gl,(255,220,90))
@modelo('ix_coatl',fitdir='left')
def f(M,s):
    mat('quet','04241c 0a4430 126a44 24945a 54bc74 98e09c dcf8cc','feather'); mat('quea','6a3a08 a8640c e09a1c fcc840 ffe88c','feather'); mat('vient','8a6a48 c8a878 ecd6a8 fff4d4','scale'); mat('turqm','1a98a8 5ce0dc d0fff8','crys'); cuad(M,s,.6,.45,.4); M.add('b','quet',[Ell((0,0,-.1),(.28,.3,.4)),Ell((0,.14,.18),(.27,.32,.28))],.1,.03,11); M.add('b','vient',[Ell((0,-.06+.11*i,.38+.045*np.sin(i)),(.2-.02*i,.075,.1)) for i in range(4)])
    for sd in (-1,1): pata(M,s,'b','picoo',(sd*.17,-.16,-.02),sd*.2,.06,0 if sd>0 else np.pi,.07,1,None,'garra',pz=.08,largo=.19,ng=3)
    M.bone('hd','b',(0,.52,.36),Rx(-.25*s.wind+.35*s.hit)*1.2); M.add('hd','quet',[Ell((0,.05,0),(.2,.2,.22)),Ell((0,-.12,-.06),(.2,.2,.18))],.08,.03,12); M.add('hd','picoo',chain(lambda t:(0,.08-.3*t**2.2,.12+.42*np.sin(t*1.65)),7,.125,.02),.02); M.add('hd','picoo',Cap((0,-.05,.14),(0,-.1-.08*(s.wind+s.hit),.36),.07,.02)); ojos(M,'hd',[(.15,.09,.12,.05,.042)],'ojr'); [M.add('hd','tinta',Cap((k*.1,.16,.17),(k*.2,.14,.05),.025,.02)) for k in (-1,1)]
    [M.add('hd','quet' if i%2 else 'quea',Cry((x,.12+.02*(i%2),-.04),(x*2.6,.46-abs(x)*.9,-.34),.07)) for i,x in enumerate((-.16,-.08,0,.08,.16))]; M.add('b','oro',Tor((0,.3,.27),.235,.045,None,Rx(1.1))); M.add('b','turqm',Dia((0,.22,.5),(.07,.09,.05)))
    for k in (-1,1): ala(M,s,k,(k*.18,.22,.0),'quea','quet',1.1,8,base=.45,swp=.75,w=.09,at=.75,ah=-1.4,sec=.7)
    for i,a in enumerate((-.5,-.25,0,.25,.5)): R=Ry(a)@Rx(.25+.1*s.sn(i)); M.add('b','quea' if i%2 else 'quet',Ell(tuple(V(0,-.02,-.4)+R@V(0,0,-.36)),(.07,.03,.42),None,R))
def bicho_cuerpo(M,s,mt,h=.9): vuelo(M,s,h,.55); return 'b'
@modelo('murci_espora')
def f(M,s):
    mat('murc','2a1024 4c2040 74365e 9c5480 c47ea4 e8b4cc fce4ec','fur'); mat('murm','3a1238 5c2256 843a76 aa5c96 d090b8','skin'); mat('setam','e06a9a','wet'); vuelo(M,s,.85,.5); M.add('b','murc',[Ell((0,0,0),(.24,.25,.22)),Ell((0,-.16,.02),(.16,.16,.16))],.08,.03,13); M.bone('hd','b',(0,.2,.1),Rx(.25*s.hit)); M.add('hd','murc',Ell((0,.02,0),(.21,.18,.19)),0,.025,13); ojos(M,'hd',[(.09,.04,.16,.05,.05)],'ojr'); M.add('hd','boca',Ell((0,-.06,.17),(.07,.04+.04*s.hit,.04))); [M.add('hd','colm',Cap((x,-.05,.2),(x,-.13,.2),.02,.004)) for x in (-.04,.04)]
    for k in (-1,1): M.add('hd','murm',Cry((k*.13,.1,0),(k*.27,.4,-.04),.1,flat=.5)); membrana(M,s,k,(k*.16,.08,-.02),'murm','murc',1.05,base=.15,am=.5,swp=.2); M.add('hd','setam',Ell((k*.05,.2,.02),(.05,.045,.05))); M.add('b','garra',Cap((k*.08,-.28,.02),(k*.09,-.4,.06),.03,.01))
def polilla(M,s,mt,al,al2,oc,cab,L=1.,calavera=False):
    vuelo(M,s,.8,.5); M.add('b',mt,[Ell((0,-.26,-.02),(.13,.2,.13)),Ell((0,0,0),(.18,.2,.17))],.05,.04,13,seam=(0,0,0)); [M.add('b',mt,Tor((0,-.2-.08*i,-.02),.12-.018*i,.022,None,Rx(np.pi/2))) for i in range(3)]; M.bone('hd','b',(0,.2,.06),Rx(.2*s.hit)); M.add('hd',cab,Ell((0,.02,.02),(.15,.14,.14)))
    if calavera: [M.add('hd','tinta',Ell((k*.065,.03,.13),(.045,.055,.05))) for k in (-1,1)]; M.add('hd','tinta',[Cap((x,-.06,.13),(x,-.1,.11),.01,.01) for x in (-.04,0,.04)]); ojos(M,'hd',[(.065,.03,.175,.018)],'ojr')
    else: ojo(M,'hd',.08,.03,.1,.05)
    for k in (-1,1):
        P=lambda t:(k*(.05+.24*t),.12+.34*t,.04+.06*t); M.add('hd',mt,chain(P,4,.022,.01)); [M.add('hd',mt,Cap(P(t),(P(t)[0]+k*.07,P(t)[1]+.05,P(t)[2]),.016,.006)) for t in (.3,.5,.7,.9)]
        fl=.45*np.sin(s.t*(2 if s.a!='idle' else 1))+.4*s.wind-.5*s.hit; c=M.bone(f'al{k}','b',(k*.12,.04,-.04),Ry(k*(.15+fl))*L); q=lambda *p:[(k*x,y) for x,y in p]
        M.add(c,al,Poly(q((0,.02),(.18,.36),(.62,.6),(.92,.52),(.86,.2),(.6,.0),(0,-.06)),.018,rnd=.012)); M.add(c,al,Poly(q((0,.0),(.5,-.02),(.68,-.24),(.52,-.5),(.4,-.42),(.28,-.62),(.1,-.4)),.018,(0,0,-.03),rnd=.012)); M.add(c,al2,Poly(q((.05,.02),(.2,.27),(.55,.45),(.72,.4),(.66,.2),(.45,.06)),.034,(0,0,0))); M.add(c,al2,Poly(q((.05,-.05),(.4,-.08),(.5,-.24),(.38,-.36),(.14,-.3)),.034,(0,0,-.03)))
        M.add(c,oc,Ell((k*.52,.3,0),(.12,.12,.055))); M.add(c,'tinta',Ell((k*.52,.3,0),(.07,.07,.075))); M.add(c,oc,Ell((k*.34,-.22,-.03),(.08,.08,.055))); M.add(c,mt,[Cap((0,0,.0),(k*.5,.56,.0),.026,.014),Cap((k*.5,.56,.0),(k*.9,.52,0),.014,.01)])
@modelo('polilla_gigante')
def f(M,s): mat('polb','2a1a14 4c3224 785038 a87c54 d4ac7c f2dcb0','fur'); mat('pola','2a1034 4a1e58 743482 a058a8 cc90cc','skin'); mat('polc','6a2a10 a8501c e08a34 fcc468','skin'); mat('polo','a86a10 f0b830 fff0a0'); polilla(M,s,'polb','pola','polc','polo','colm',1.02,True)
@modelo('polilla_luz')
def f(M,s): mat('luzb','5a3a18 94682c cc9c48 f0cc78 fff0b8 fffdf0','fur'); mat('luza','8a5a28 c89048 f0c880 fde8b8 fffaea','skin'); mat('luzc','c89038 f4cc70 fff0b4 ffffe8','skin'); mat('luzo','e09020 ffd860 fffbd8','glow'); polilla(M,s,'luzb','luza','luzc','luzo','luzb',1.02); M.light('b',(0,.1,.3),.8,.3*(1+s.gl),(255,235,150))
# ---- gente alada ----
def pelo(M,b,mt,L=.22,y=.12,r=.205,flq=True):   # melena corta con flequillo
    M.add(b,mt,[Ell((0,y+.05,-.055),(r*1.06,r*.95,r*.98))],0,.015,9); M.add(b,mt,[Cap((k*.165,y-.0,-.07),(k*.18,y-L,-.09),.075,.04) for k in (-1,1)]+[Cap((0,y,-.12),(0,y-L*1.1,-.15),.14,.08)],.04,.015,10); flq and M.add(b,mt,[Cap((x*.5,y+.19,.1),(x*1.15,y+.085+abs(x)*.0-(.03 if abs(x)>.1 else 0),.195-abs(x)*.55),.05,.022) for x in (-.15,-.055,.05,.14)],.01)
def cara(M,b,y=.08,ojm='tinta',pi='piel',r=(.18,.18,.175),bo=True):
    M.add(b,pi,Ell((0,y,0),r)); 
    for k in (-1,1): M.add(b,ojm,Ell((k*.075,y-.01,r[2]*.93),(.026,.042,.025)),0,e=.6); M.add(b,'blanco',Ell((k*.075-.008,y+.012,r[2]*.93+.022),(.01,.012,.008)))
    bo and M.add(b,'rubor',[Ell((k*.115,y-.07,r[2]*.8),(.025,.014,.02)) for k in (-1,1)])
def arpia(M,s,al,al2,cu,pch,pe,pi='piel',ojm='tinta',L=1.15,ado='oro',cab=None):
    vuelo(M,s,.86,.6,.35); M.add('b',cu,[Ell((0,-.12,0),(.18,.2,.17)),Ell((0,.12,0),(.17,.2,.15))],.08,.02,12); M.add('b',pch,[Ell((0,.14,.05),(.165,.17,.13)),Ell((0,.02,.06),(.13,.13,.12))],.05,.015,12); M.add('b',ado,[Cap((k*.13,.27,.1),(0,.08,.19),.02,.016) for k in (-1,1)]); M.add('b','zafi' if ado=='oro' else 'amat',Dia((0,.09,.2),(.045,.06,.03)))
    M.add('b',pi,Cap((0,.26,0),(0,.36,.01),.06,.06)); M.bone('hd','b',(0,.38,.02),Rx(-.1*s.wind+.12*s.hit)@Rz(.04*s.sn(0))*1.12)
    if cab: cab()
    else: cara(M,'hd',.1,ojm,pi); pelo(M,'hd',pe,.24,.14)
    for k in (-1,1):
        ala(M,s,k,(k*.12,.18,-.04),al,al2,L,9,base=.28,swp=.28,w=.075,at=.5,ah=-1.35,am=.42,sec=.6); sw=.25*s.sn(k*1.5)*s.wk; H=V(k*.1,-.22,.02); K=V(k*.13,-.44,.1+.25*s.hit); E=V(k*.12,-.68+.12*s.hit,.02+.38*s.hit+sw*.4); M.add('b',cu,Cap(tuple(H),tuple(K),.12,.07),0,.025,12); M.add('b','picob',Cap(tuple(K),tuple(E),.038,.03)); [M.add('b','picob',Cap(tuple(E),tuple(E+V(a,-.08,.12*c)),.032,.008)) for a,c in ((-.07,1),(0,1.3),(.07,1),(0,-.9))]
    for i,a in enumerate((-.5,-.25,0,.25,.5)): R=Ry(a)@Rx(.75); M.add('b',al if i%2 else al2,Ell(tuple(V(0,-.2,-.1)+R@V(0,0,-.22)),(.06,.022,.27),None,R))
def tiara(M,b,mt='oro',gem='rubi',y=.2,h=.2,n=5,r=.17):
    M.add(b,mt,Tor((0,y,0),r+.015,.026,None,Rx(np.pi/2-.15))); [M.add(b,mt,Cry((np.sin(a)*r,y,np.cos(a)*r),(np.sin(a)*r*1.5,y+h*(1-.3*abs(a)),np.cos(a)*r*1.1),.045)) for a in np.linspace(-1.2,1.2,n)]; M.add(b,gem,Dia((0,y+.01,r+.03),(.035,.05,.025)))
@modelo('arpia_dorada')
def f(M,s): mat('ador','4a260c 80481a b8782c e4a84c fcd484 fff0c0 fffdf0','feather'); mat('ador2','6a4420 a07038 d0a060 f0cc94 fdecc8 ffffff','feather'); mat('rubio','6a3a0c a8681a e0a430 fcd460 fff4ac','feather'); arpia(M,s,'ador','ador2','ador2','oro','rubio'); tiara(M,'hd','oro','rubi',.23,.24)
@modelo('arpia_alba')
def f(M,s): mat('aalb','5a1e2c 94384a cc6468 f09880 fcc89c ffecc8','feather'); mat('aalb2','8a4a1c c8802c f4b448 ffdc80 fff6c8','feather'); mat('albp','8a3a20 c86430 f09a48 fcc870','feather'); arpia(M,s,'aalb2','aalb','aalb','oro','albp'); tiara(M,'hd','oro','rubi',.23,.2,7); M.light('hd',(0,.3,.3),.5,.25,(255,210,130))
@modelo('arpia_nihil')
def f(M,s): mat('anih','140a24 281440 422264 623890 8a5cb8 b894dc e8d8f8','feather'); mat('anih2','2c1044 4c1c6c 743498 a05cc0 d09ce4','feather'); mat('pieln','4a3a5c 7c6890 b0a0bc dcd0e0 f8f0f8','skin'); arpia(M,s,'anih','anih2','anih','anih2','anih','pieln','ojv'); tiara(M,'hd','oro','amat',.23,.26)
@modelo('arpia_tormenta')
def f(M,s):
    mat('ator','100e20 1e1a36 322c54 4c4478 6e649c a098c4','feather'); mat('ator2','1a2c50 28507c 3c84a4 6cc0c8 b8f0ec','feather'); mat('turqp','0c4a50 12787a 1fa89a 45d4b8 8cf0d4 ccffee','metal')
    def cab(): cara(M,'hd',.1); M.add('hd','ator',Ell((0,.12,-.05),(.2,.19,.19)),0,.02,10); M.add('hd','ator',Cone((0,.2,0),(0,.36,0),.215,.22)); M.add('hd','oro',[Tor((0,.215,0),.22,.022,None,Rx(np.pi/2)),Tor((0,.355,0),.22,.022,None,Rx(np.pi/2))]); M.add('hd','oro',Cry((0,.34,.12),(0,.54,.12),.05)); M.add('hd','zafi',Dia((0,.28,.225),(.04,.05,.03)))
    arpia(M,s,'ator','ator2','ator','turqp','ator',cab=cab); M.add('b','blanco',Tor((0,.29,.02),.11,.05,None,Rx(np.pi/2)),0,.03,14)
@modelo('arpia_cumbre')
def f(M,s):
    mat('acum','04301c 0a5030 147a44 2ca45c 68cc80 b4ecac','feather'); mat('acum2','0a3a2c 126048 209068 48bc8c 94e4bc','feather'); mat('pecho','8a5a10 c8901c f4c03c ffe480 fffbd0','feather')
    def cab():
        cara(M,'hd',.1,r=(.19,.18,.18)); M.add('hd','acum',[Ell((0,.13,-.06),(.23,.21,.2))],0,.02,10); M.add('hd','oro',Tor((0,.1,.08),.2,.028)); [M.add('hd','acum',Cry((k*.14,.24,0),(k*.24,.5,-.04),.085)) for k in (-1,1)]; M.add('hd','picob',Cap((0,.08,.17),(0,.03,.24),.035,.01)); M.add('hd','oro',Cry((0,.28,.1),(0,.46,.1),.05))
    arpia(M,s,'acum','acum2','acum','pecho','acum',cab=cab); M.add('b','oro',Poly([(-.17,.13),(.17,.13),(.13,-.1),(0,-.24),(-.13,-.1)],.025,(0,.12,.16),None,None,-1.2))
@modelo('silfide')
def f(M,s):
    mat('silp','1c5a68 3a94a0 74ccc8 b4f0e4 e8fffa','skin'); mat('silh','0c4450 127480 20a8a8 58d8c8 a8f8e4 ecfffa','feather'); mat('silw','2a8a9c 58c4cc a0ecec dcffff ffffff','glass'); vuelo(M,s,.72,.6,.3); sw=s.sn(0)
    f_=lambda t:(np.sin(t*7+s.t)*.2*t,-.12-.5*t,np.cos(t*7+s.t)*.16*t); M.add('b','silh',chain(f_,10,.16,.03),.03); [M.add('b','silw',chain(lambda t,q=q:(np.cos(t*3.6+q+s.t)*(.26+.14*q/3),-.34-.12*q/3-.08*t,np.sin(t*3.6+q+s.t)*(.26+.14*q/3)),9,.035,.008)) for q in (0,3.1)]
    M.add('b','silh',[Ell((0,-.06,0),(.15,.16,.13)),Ell((0,.1,0),(.13,.14,.11))],.06,.01,9); M.add('b','oro',Dia((0,.13,.12),(.03,.045,.025))); M.bone('hd','b',(0,.34,.02),Rx(-.1*s.wind+.15*s.hit)*1.2); cara(M,'hd',.08,'ojg','silp',(.175,.175,.17),False); pelo(M,'hd','silh',.26,.12,.2); M.add('hd','silh',chain(lambda t:(.12*t+.05*sw,.28+.16*np.sin(t*2.5),-.08-.2*t),5,.08,.02))
    for k in (-1,1):
        a=.5+1.6*s.wind+.9*s.hit+.1*sw; E=V(k*(.13+.26*np.cos(a-.6)),.18+.26*np.sin(a-1.),.1+.28*s.hit); M.add('b','silp',Cap((k*.13,.17,0),tuple(E),.05,.04)); M.add('hd','silp',Cry((k*.16,.08,0),(k*.32,.16,-.04),.045))
        fl=.4*np.sin(s.t*2)+.3*s.wind-.4*s.hit; c=M.bone(f'al{k}','b',(k*.06,.12,-.12),Ry(k*(.35+fl))); [M.add(c,'silw',Ell((k*np.cos(q)*l*.55,np.sin(q)*l*.55,0),(l*.52,.12,.015),None,Rz(q if k>0 else np.pi-q))) for q,l in ((.75,.75),(.2,.72),(-.4,.55))]
@modelo('querubin')
def f(M,s):
    mat('blap','6a6a88 9a9cb8 c8ccdc eaeef6 ffffff','feather'); mat('tun','8a88a8 b8b8cc e0e0ec fbfbff','cloth'); mat('halo_','f0b030 ffe070 fffbd0','glow'); mat('dorp','6a3a10 a86c20 dca038 fcd060 fff0a4','skin'); vuelo(M,s,.62,.6,.3); M.add('b','tun',[Cone((0,-.24,0),(0,.16,0),.22,.13,None,.02,6,0),Ell((0,.1,0),(.15,.14,.13))],.03); M.add('b','oro',Tor((0,-.02,0),.165,.028,None,Rx(np.pi/2))); M.add('b','oro',Cap((-.12,.2,.08),(.12,-.02,.16),.03,.03))
    for k in (-1,1): sw=.12*s.sn(k); M.add('b','dorp',[Cap((k*.08,-.2,0),(k*.1,-.34,.06+sw),.075,.06),Cap((k*.1,-.34,.06+sw),(k*.1,-.44,.0+sw),.06,.05)],.02); a=.2+1.7*s.wind+.7*s.hit; M.add('b','dorp',Cap((k*.14,.14,0),(k*(.3-.05*s.hit),.08+.22*np.sin(a-.3),.1+.3*s.hit),.055,.05)); ala(M,s,k,(k*.06,.12,-.1),'blap','blap',.8,7,base=.45,swp=.35,w=.09,at=.55,ah=-1.1,am=.45)
    M.bone('hd','b',(0,.3,.02),Rx(.12*s.hit)*1.3); cara(M,'hd',.08,'tinta','dorp'); M.add('hd','oro',[Ell((np.sin(a)*.14,.16+.05*np.cos(b),np.cos(a)*.1*np.sin(b)+-.02),(.085,.08,.085)) for a in np.linspace(0,5.4,6) for b in (.8,)]+[Ell((0,.2,-.02),(.15,.1,.14))],.02,.02,14); M.add('hd','halo_',Tor((0,.38+.02*s.sn(0),-.02),.15,.024,None,Rx(np.pi/2-.2)),0,e=.75); M.light('hd',(0,.38,.05),.5,.4*(1+s.gl),(255,230,140))
@modelo('espiritu_escarcha')
def f(M,s):
    mat('escv','16264c 28447c 4470ac 74a4d4 b0d4f0 e8f8ff','cloth'); mat('hielo','12305a 1f5490 3a84c8 66b2ea a0daf8 d8f4ff ffffff','crys'); vuelo(M,s,.8,.55); M.add('b','escv',[Cone((0,-.4,0),(0,.1,0),.05,.2,None,.02,6,s.t)]); M.add('b','hielo',Cry((0,-.2,0),(0,-.62,.02),.13)); M.bone('hd','b',(0,.16,.03),Rx(.2*s.hit)*1.1); M.add('hd','escv',[Ell((0,.04,0),(.24,.24,.22)),Cap((0,.2,-.02),(0,.36,-.1),.1,.02)],.06,.015,8); M.add('hd','tinta',Ell((0,.02,.13),(.15,.16,.12))); ojos(M,'hd',[(.06,.03,.235,.03,.036)],'ojg',.8)
    for k in (-1,1): membrana(M,s,k,(k*.16,.08,-.04),'hielo','escv',.95,base=.1,am=.5,swp=.25,garra='hielo'); M.add('b','hielo',Cry((k*.16,.08,.0),(k*.26,.34,-.04),.07))
    M.light('hd',(0,.04,.3),.45,.45*(1+s.gl),AZU)
@modelo('mantis_jade',sc=1.05)
def f(M,s):
    mat('manj','062418 0e4028 1a6238 30884a 5cb464 a0dc8c e0f8c8','chitin'); mat('hojj','0a4a3a 14785a 2cac80 74dcac c0fadc ffffff','crys'); w,h=s.wind,s.hit; cuad(M,s,.78,.25,.4); b='b'
    for sd in (-1,1):
        ph=0 if sd>0 else np.pi; pata(M,s,b,'manj',(sd*.14,-.06,-.02),sd*.42,.2,ph,.055,-1,None,'garra',pz=.07,largo=.13); pata(M,s,b,'manj',(sd*.13,-.06,-.14),sd*.36,-.34,ph+np.pi,.055,1,None,'garra',pz=.07,largo=.12)
    M.add(b,'manj',[Ell((0,0,-.1),(.19,.17,.2)),Cap((0,.02,-.02),(0,.36,.06),.14,.19)],.06); M.add(b,'manj',Ell((0,-.02,-.4),(.16,.14,.32),None,Rx(.25)),0,0,9,seam=(.012,5,0)); M.add(b,'oro',[Tor((0,.12,.02),.135,.022,None,Rx(np.pi/2)),Dia((0,.32,.2),(.06,.1,.04))])
    M.bone('hd',b,(0,.6,.1),Rx(.2*h)@Ry(.1*s.sn(0))*1.15); M.add('hd','manj',[Ell((0,.06,0),(.17,.14,.13)),Cap((0,.0,.04),(0,-.12,.09),.1,.045)],.05); ojos(M,'hd',[(.12,.08,.07,.07,.055)],'oja',.5); [M.add('hd','oro',chain(lambda t:(k*(.07+.14*t),.16+.2*t,.02),3,.035,.01)) for k in (-1,1)]; M.add('hd','oro',Cry((0,.14,.06),(0,.32,.04),.05))
    for k in (-1,1):
        up=1.5*w-.35*h; c=M.bone(f'br{k}',b,(k*.19,.38,.06),Ry(-k*(.1+.5*h))@Rx(-.45-1.5*w-.9*h)@Rz(k*(1.25-.1*w-.6*h))); M.add(b,'oro',Ell((k*.2,.38,.05),(.1,.09,.1))); M.add(c,'manj',Cap((0,0,0),(0,-.32,0),.06,.055)); M.add(c,'oro',Ell((0,-.33,0),(.075,.075,.075)))
        d=M.bone(f'ho{k}',c,(0,-.33,0),Rx(-.55-.5*w-.25*h)@Rz(-k*(.5+.25*w))*1.35); M.add(d,'manj',Cap((0,0,0),(0,-.16,0),.06,.05)); M.add(d,'hojj',Poly([(-k*.05,-.1),(k*.07,-.12),(k*.17,-.36),(k*.16,-.62),(k*.02,-.92),(k*.04,-.6),(-k*.04,-.34)],.03,(0,0,0),None,None,0,0,.008,.06)); M.add(d,'oro',Cap((-k*.05,-.12,0),(k*.08,-.12,0),.035,.035))
    [M.add(b,'hojj',Ell((k*.1,.02,-.42),(.1,.03,.34),None,Rx(.3)@Rz(k*.5))) for k in (-1,1)]
