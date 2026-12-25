from px3d import *
from modelos_01_blobs import corona
def _gesto(m,wd,ht,k):   # ataques distintos (8.30): devuelve (brazo adelante, brazo abierto, codo) de cada lado
    d=k==1
    return dict(aplasta=(2.7*wd+.95*ht,-.2*ht,.55*wd),
        punetazo=(-.8*wd+1.6*ht,.1*wd-.3*ht,1.5*wd-.15*ht) if d else (1.0*wd-.4*ht,.1*wd,1.1*wd+1.0*ht),
        gancho=(-.6*wd+2.35*ht,.15*wd-.25*ht,1.1*wd+.55*ht) if d else (.7*wd-.5*ht,.15*wd+.3*ht,1.0*wd+.5*ht),
        suelo=(2.9*wd+.92*ht,-.1*wd-.35*ht,.4*wd) if d else (.3*wd-.55*ht,.4*wd+.55*ht,.3*wd+.5*ht),
        palmada=(1.3*wd+1.45*ht,1.25*wd-.62*ht,.15*wd+.25*ht),
        barrido=(1.15*wd+1.35*ht,1.15*wd-.55*ht,.1*wd) if d else (-.4*wd-.5*ht,.3*wd+.5*ht,.5*wd+.4*ht),
        pisoton=(.7*wd-.25*ht,.85*wd+.95*ht,.7*wd),
        embiste=(.5*wd+.55*ht,.1*wd-.1*ht,1.5*wd+1.6*ht),
        zarpazo=(1.7*wd+1.05*ht,1.0*wd-.85*ht,.8*wd+.35*ht),
        pecho=(-.35*wd-.65*ht,.35*wd+.75*ht,1.2*wd+.2*ht))[m]
_TOR=dict(aplasta=(0,0,-.24,.44,0),punetazo=(.8,-.85,-.05,.22,.1),gancho=(.65,-.7,.4,-.2,.06),suelo=(.15,-.35,-.25,.6,.04),palmada=(0,0,-.2,.28,.04),barrido=(.95,-1.1,-.05,.25,0),pisoton=(0,0,-.22,.2,.0),embiste=(.35,.95,.3,.5,.3),zarpazo=(0,0,-.2,.4,.12),pecho=(0,0,.35,-.4,.05))   # giro y flexión del torso (carga, golpe) y avance extra
def golem(M,s,T):
    """gólem: T = dict(cuerpo, junta, formas, medidas). Devuelve los huesos por nombre: root torso head shL upL foL haL thL snL"""
    g=T.get; w=g('w',1.); hp=g('hip',.5); al=g('arm',1.); wd,ht,hu=s.wind,s.hit,s.hurt; two=g('two',1); m=g('atk','aplasta'); g0,g1,f0,f1,av=_TOR[m]
    R=M.bone('root','w',(0,hp,(.12+av)*ht-(.05+av*.4)*wd-.07*hu),Ry(-.1*s.st)); M.bone('torso','root',(0,.04,0),Ry(.17*s.st+g0*wd+g1*ht)@Rx(.06+.02*s.br+.06*s.wk+f0*wd+f1*ht-.25*hu)@Rz(.05*s.ct))
    M.bone('head','torso',(0,g('hy',.88),g('hz',.12)),Rx(-.04+.03*s.br-.1*wd-.68*f1*ht-.15*hu)@Ry(-.12*s.st-.75*(g0*wd+g1*ht))*g('hs',1.12))
    for n,k in (('L',-1),('R',1)):
        side=1 if (two or k==1) else .15; ga,gs,ge=_gesto(m,wd,ht,k); a=-.48*k*s.st+ga*side+.3*hu; e=.16+.12*k*s.st+ge*side; sp=g('sp',.34)+.03*s.br+gs*side+.3*hu
        M.bone('sh'+n,'torso',(k*g('sx',.58)*w,g('sy',.7),0),Rx(-a*.35)@Rz(k*.1)); M.bone('up'+n,'torso',(k*(g('sx',.58)*w+.07),g('sy',.7)-.03,0),Rx(-a)@Rz(k*sp)); M.bone('fo'+n,'up'+n,(0,-.36*al,0),Rx(-.2-e)@Rz(-k*sp*.75)*g('fs',1.32)); M.bone('ha'+n,'fo'+n,(0,-.43*al,0),Rx(-.08))
        l=.55*k*s.st+(.4*ht if k==-1 else -.25*ht)*1.-.12*hu*k; kn=.7*max(0,-k*s.ct*-1)*s.wk*.9+.25*ht*(k==-1); pz=(k==1)*(m=='pisoton'); l+=pz*(1.25*wd-.1*ht); kn+=pz*1.5*wd+(m=='suelo')*.35*ht; M.bone('th'+n,'root',(k*g('lx',.25)*w,-.03,0),Rx(-l)@Rz(k*.08)*g('ls',1.08)); M.bone('sn'+n,'th'+n,(0,-.27,.01),Rx(l*.5+kn)@Rz(-k*.08))
    M.ground([('sn'+n,(0,-.36,z)) for n in 'LR' for z in (-.1,.18)])
def dedos(M,b,mt,k,sz=1.,gar=None,n=4):
    for i,x in enumerate(np.linspace(-.1,.1,n)): M.add(b,mt,[Cap((x*sz,-.1*sz,.04*sz),(x*1.1*sz,-.21*sz,.08*sz),.046*sz,.042*sz),Cap((x*1.1*sz,-.21*sz,.08*sz),(x*sz,-.27*sz,-.01),.042*sz,.034*sz)],.02); gar and M.add(b,gar,Cap((x*sz,-.25*sz,.06),(x*.95*sz,-.36*sz,.09),.03*sz,.005))
    M.add(b,mt,Cap((-k*.13*sz,-.06*sz,.07*sz),(-k*.1*sz,-.2*sz,.13*sz),.05*sz,.036*sz))
def roca(M,mt,T,seed=0,**o):   # cuerpo de rocas talladas estándar
    w=T.get('w',1.); al=T.get('arm',1.); o2=dict(o)
    M.add('torso',mt,[Rock((-.24*w,.6,0),(.36*w,.32,.33),None,seed+1),Rock((.24*w,.6,0),(.36*w,.32,.33),None,seed+2),Rock((0,.62,.06),(.3*w,.3,.32),None,seed+3)],.03,**o); M.add('torso',mt,Rock((0,.26,0),(.3*w,.22,.26),None,seed+4),0,**o); M.add('root',mt,Rock((0,0,0),(.27*w,.15,.23),None,seed+5),0,**o)
    for n,k in (('L',-1),('R',1)):
        M.add('sh'+n,mt,[Rock((k*.04,.02,0),(.27,.25,.27),None,seed+6+k)],0,**o); M.add('up'+n,mt,Rock((0,-.2*al,0),(.13,.2*al,.13),None,seed+9),0,**o)
        M.add('fo'+n,mt,[Rock((0,-.16*al,0),(.19,.2*al,.2),None,seed+10+k),Rock((0,-.34*al,.01),(.17,.15*al,.18),None,seed+13)],.02,**o); M.add('ha'+n,mt,Rock((0,-.05,.02),(.15,.13,.14),None,seed+14)); dedos(M,'ha'+n,mt,k)
        M.add('th'+n,mt,Rock((0,-.1,0),(.18,.2,.19),None,seed+16+k),0,**o); M.add('sn'+n,mt,[Rock((0,-.12,0),(.16,.18,.17),None,seed+18+k)],0,**o); M.add('sn'+n,mt,Rock((0,-.28,.05),(.2,.1,.24),None,seed+20+k))
def ojos(M,b,y,x,z,mt='ojg',r=(.05,.026,.03),rot=.25,soc=True):
    for k in (-1,1):
        if soc: M.add(b,'tinta',Ell((k*x,y,z-.02),(r[0]*1.55,r[1]*2.1,r[2]*1.2),None,Rz(k*rot)))
        M.add(b,mt,Ell((k*x,y,z+.012),r,None,Rz(k*rot)),0,e=.7)
LAVA=(255,120,30); TEAL=(70,255,205); AMB=(255,190,60); PUR=(190,90,255); AZU=(90,190,255); VER=(90,240,120)
@modelo('golem_lava')
def f(M,s):
    mat('basalto','140e16 251c26 3a2e38 554650 74626a 978484 beaea8','stone'); mat('lava','8a1c08 d8420c ff7a12 ffb52a ffe878 fffde0','glow'); T=dict(w=1.05,hy=.86,hz=.16); golem(M,s,T); cr=('lava',3.3,.07+.03*s.gl,.6)
    roca(M,'basalto',T,3,crack=cr); mat('punta','8d8890','stone')
    M.add('head','basalto',[Rock((0,.1,.02),(.24,.22,.22),None,7),Rock((0,-.02,.1),(.2,.13,.16),None,8)],0,crack=('lava',5,.04,.3)); M.add('head','basalto',Box((0,.1,.22),(.2,.035,.05),.02,None,Rx(.35))); ojos(M,'head',.045,.095,.235,'lava',(.055,.024,.03),.35); M.add('head','lava',Cry((0,.22,-.02),(0,.56,-.03),.15),0,e=.55); [M.add('head','basalto',Rock((x,.27,z),(.12,.14,.11),None,i+4)) for i,(x,z) in enumerate(((-.16,0),(.16,0),(0,-.14)))]
    M.add('torso','lava',[Cap((0,.3,.27),(0,.66,.38),.03,.04),Cap((0,.62,.37),(-.22,.76,.3),.035,.015),Cap((0,.62,.37),(.22,.76,.3),.035,.015),Cap((0,.42,.32),(-.16,.36,.27),.028,.012),Cap((0,.42,.32),(.16,.36,.27),.028,.012)],.03,e=.75); M.light('torso',(0,.5,.5),.7,.55*(1+s.gl),LAVA)
    for n,k in (('L',-1),('R',1)): M.add('sh'+n,'lava',Cry((k*.08,.16,-.02),(k*.17,.46,-.04),.09),0,e=.5); M.add('fo'+n,'punta',Cry((k*.12,-.1,.0),(k*.27,.14,.02),.1)); M.add('sn'+n,'lava',Ell((0,-.355,.07),(.19,.035,.22)),0,e=.6); M.light('ha'+n,(0,-.1,.1),.4,.4+.5*s.gl,LAVA)
@modelo('coloso_ruinas')
def f(M,s):
    mat('ruina','2a2220 443a33 62554a 847562 a5957c c5b698 e4d9bd','stone'); mat('musgo','1c2c12 34481a 526a20 76902c 9cb440 c4d664 e8f0a0','moss'); T=dict(w=1.2,sx=.58,hy=.92,hz=.02,arm=1.0,fs=1.2,ls=1.12,sp=.22); golem(M,s,T); o=dict(top=('musgo',1.12))
    B=lambda b,c,r,**k: M.add(b,'ruina',Box(c,r,.045),0,.02,5,**k)
    B('torso',(0,.62,0),(.42,.2,.3),**o); B('torso',(0,.36,0),(.33,.09,.25)); B('torso',(0,.2,0),(.29,.09,.22)); B('root',(0,0,0),(.26,.12,.2)); M.add('torso','oro',Tor((0,.58,.31),.16,.035)); M.add('torso','oro',Ell((0,.58,.3),(.14,.14,.05)))
    B('head',(0,.08,0),(.17,.2,.16)); 
    for k in (-1,1): M.add('head','tinta',Box((k*.075,.13,.16),(.035,.055,.02),.008)); M.add('head','brasa',Ell((k*.075,.12,.18),(.016,.02,.012)))
    M.add('head','tinta',[Cap((-.05,-.05,.165),(0,-.02,.17),.014,.014),Cap((0,-.02,.17),(.05,-.05,.165),.014,.014)]); corona(M,'head',.26,.16,'zafi',h=.13,n=6)
    for n,k in (('L',-1),('R',1)):
        B('sh'+n,(k*.1,.1,0),(.28,.11,.25),**o); B('sh'+n,(k*.06,-.09,0),(.22,.1,.21)); M.add('sh'+n,'musgo',[Cap((k*.1+x,.15,.24),(k*.1+x,-.1-.09*(i%3),.27),.055,.015) for i,x in enumerate((-.2,-.06,.09,.2))],.03,.03,10)
        B('up'+n,(0,-.2,0),(.13,.16,.13)); B('fo'+n,(0,-.1,0),(.19,.13,.18),**o); B('fo'+n,(0,-.34,.01),(.21,.13,.2)); B('ha'+n,(0,-.06,.02),(.19,.1,.16))
        for x in (-.14,-.047,.047,.14): B('ha'+n,(x,-.2,.05),(.042,.1,.1))
        B('th'+n,(0,-.1,0),(.17,.15,.17),**o); B('sn'+n,(0,-.12,0),(.19,.14,.19)); B('sn'+n,(0,-.29,.05),(.21,.075,.25)); 
        for x in (-.13,0,.13): B('sn'+n,(x,-.31,.27),(.06,.05,.06))
mat('brasa','c8a040 ffe080 fff8d0','glow')
@modelo('guardian_ambar')
def f(M,s):
    mat('tierra','221610 3a281c 57402c 775a3c 987a52 b99c70 dcc79c','stone'); mat('ambar','4a1c06 823806 bc5e08 e88c14 fdb93c ffe07c fff6cc','crys'); mat('ambg','c86a0a f59a1c ffc84c ffee9c ffffe8','glow'); T=dict(w=1.08,hy=.88,hz=.06); golem(M,s,T); roca(M,'tierra',T,31)
    M.add('head','tierra',Rock((0,.06,0),(.19,.17,.18),None,5)); M.add('head','tinta',Box((0,.06,.16),(.14,.04,.03),.01)); ojos(M,'head',.06,.07,.18,'brasa',(.026,.022,.02),0,False); corona(M,'head',.18,.2,'zafi',h=.17,n=6); M.add('head','ambar',Cry((0,.2,0),(0,.66,-.02),.14,m=.55))
    M.add('torso','ambg',Dia((0,.58,.36),(.17,.22,.12)),0,e=.6); M.add('torso','oro',Poly([(0,-.29),(.23,0),(0,.29),(-.23,0)],.04,(0,.58,.33))); M.light('torso',(0,.58,.5),.6,.5*(1+s.gl),AMB)
    for n,k in (('L',-1),('R',1)): M.add('sh'+n,'ambar',Cry((k*.06,.12,0),(k*.24,.46,-.02),.12)); M.add('fo'+n,'ambar',Cry((k*.13,-.3,0),(k*.27,.12,0),.13,m=.45))
@modelo('golem_runico')
def f(M,s):
    mat('pizar','1b1626 2f2840 484060 675d80 8a80a2 b0a7c2 dcd6e6','stone'); mat('runa','b06a10 f0a020 ffd050 fff4b0','glow'); mat('ojg','1a6ac8 3cb0f8 a0ecff ffffff','glow'); redondo(M,s,'pizar','runa',AMB)
@modelo('guardian_jade')
def f(M,s): mat('jade','0c2a28 144640 1f6656 318a6c 58b088 92d4ac d4f4d8','wet'); mat('jadeg','108a50 28d870 90ffb0 f0fff0','glow'); redondo(M,s,'jade','jadeg',VER,True)
def redondo(M,s,mt,gl,col,oro=False,cara=True):
    T=dict(w=1.,sx=.6,hy=.86,hz=.06,arm=.98); golem(M,s,T); rib='oro' if oro else mt
    M.add('torso',mt,[Ell((0,.52,0),(.44,.36,.34)),Ell((0,.2,0),(.28,.2,.24))],.08); M.add('torso',gl,Tor((0,.52,.33),.13,.026),0,e=.6); M.add('torso',gl,Ell((0,.52,.33),(.05,.05,.03)),0,e=.85); M.add('torso','oro',Tor((0,.52,.31),.19,.022)); M.light('torso',(0,.52,.45),.45,.45*(1+s.gl),col)
    if oro: M.add('torso','oro',[Cap((-.36,.72,.16),(0,.86,.27),.026,.026),Cap((.36,.72,.16),(0,.86,.27),.026,.026),Cap((-.36,.72,.16),(-.2,.24,.24),.022,.022),Cap((.36,.72,.16),(.2,.24,.24),.022,.022),Cap((-.2,.24,.24),(0,.08,.26),.022,.022),Cap((.2,.24,.24),(0,.08,.26),.022,.022)])
    else: M.add('torso',gl,[Cap((k*.28,.6+d,.25-abs(d)*.2),(k*.33,.52+d,.21-abs(d)*.2),.016,.016) for k in (-1,1) for d in (0,-.22,.16)],0,e=.45)
    M.add('head',mt,[Ell((0,.1,0),(.22,.2,.21)),Ell((0,.0,.08),(.17,.1,.14))],.05); ojos(M,'head',.09,.085,.19,'ojg' if not oro else gl,(.045,.022,.03),.3)
    if oro: M.add('head','oro',Tor((0,.16,0),.215,.025,None,Rx(np.pi/2+.1)))
    for n,k in (('L',-1),('R',1)):
        M.add('sh'+n,mt,Ell((k*.03,.02,0),(.24,.23,.24))); M.add('sh'+n,rib,Tor((k*.09,0,.12),.13,.02,None,Ry(k*.6))); M.add('up'+n,'hierro',Cap((0,-.05,0),(0,-.32,0),.09,.08)); M.add('fo'+n,mt,[Ell((0,-.24,0),(.2,.27,.2))]); M.add('fo'+n,rib,Tor((0,-.4,0),.15,.022,None,Rx(np.pi/2))); M.add('fo'+n,gl,Ell((k*.17,-.2,.06),(.025,.06,.05)),0,e=.5)
        M.add('ha'+n,mt,Ell((0,-.05,.01),(.14,.12,.13))); dedos(M,'ha'+n,mt,k,1.05,None,3); M.add('th'+n,mt,Ell((0,-.1,0),(.16,.2,.17))); M.add('sn'+n,mt,[Ell((0,-.14,0),(.16,.18,.17)),Ell((0,-.27,.05),(.19,.1,.22))],.05); M.add('sn'+n,rib,Tor((0,-.19,0),.165,.018,None,Rx(np.pi/2)))
@modelo('golem_nube')
def f(M,s):
    mat('nube','4a4f86 5f69a6 8793c8 aebae4 ccd7f4 e6edfd fbfdff','cloud'); mat('ojg','1a6ac8 3cb0f8 a0ecff ffffff','glow'); T=dict(w=1.05,sx=.6,hy=.88,hz=.06); golem(M,s,T); E=lambda b,*q: M.add(b,'nube',[Ell(c,r) for c,r in q],.05)
    E('torso',((-.22,.6,.05),(.3,.27,.3)),((.22,.6,.05),(.3,.27,.3)),((0,.75,-.05),(.32,.2,.27))); E('torso',((0,.25,.02),(.27,.2,.24)),((-.15,.36,.08),(.17,.12,.17)),((.15,.36,.08),(.17,.12,.17))); E('head',((0,.1,0),(.25,.22,.22)),((-.12,.02,.06),(.14,.12,.14)),((.12,.02,.06),(.14,.12,.14))); ojos(M,'head',.07,.095,.215,'ojg',(.05,.028,.03),.35)
    for n,k in (('L',-1),('R',1)):
        E('sh'+n,((k*.02,.02,0),(.25,.23,.25)),((k*.14,.08,.05),(.15,.14,.16))); M.add('sh'+n,'rizo',chain(lambda t:(k*.08+np.cos(t*9)*.12*(1-t*.8),.02+np.sin(t*9)*.12*(1-t*.8),.245),10,.022,.014)); E('up'+n,((0,-.18,0),(.13,.17,.13))); E('fo'+n,((0,-.12,0),(.19,.17,.19)),((k*.05,-.3,.02),(.21,.18,.2))); E('ha'+n,((0,-.05,.02),(.17,.14,.15))); dedos(M,'ha'+n,'nube',k,1.2,None,3); E('th'+n,((0,-.1,0),(.17,.18,.18))); E('sn'+n,((0,-.14,0),(.17,.16,.17)),((0,-.27,.06),(.2,.1,.23)))
@modelo('golem_rayo')
def f(M,s): mat('cobre','2a1a1c 503634 7a564c a47c68 cba58a ecd0b0 fff0d8','stone'); mat('rayo','c8780a ffb81c ffe870 ffffe0','glow'); mat('negro','0d0d14 1c1b25 302d38 4b4650 6f6769 9c9288 d6cbb4','metal'); mecha(M,s,'negro','rayo',AMB,'oro','cobre')
def mecha(M,s,mt,gl,col,ar,piel=None):
    T=dict(w=1.05,sx=.6,hy=.9,hz=.03); golem(M,s,T); pl=piel or mt
    M.add('torso',mt,[Ell((-.2,.62,.02),(.27,.22,.27)),Ell((.2,.62,.02),(.27,.22,.27))],.05); M.add('torso',mt,Cone((0,.06,0),(0,.48,0),.2,.3)); M.add('torso',ar,[Tor((0,.26,0),.27,.03,None,Rx(np.pi/2)),Tor((0,.12,0),.23,.03,None,Rx(np.pi/2))]); M.add('torso',ar,[Poly([(-.42,.2),(-.12,.16),(0,.02),(.12,.16),(.42,.2),(.3,.02),(.2,-.02),(0,-.24),(-.2,-.02),(-.3,.02)],.03,(0,.62,.27),None,None,-.35)]); M.add('torso',gl,Rock((0,.56,.32),(.11,.12,.06),None,3),0,e=.75); M.add('torso',ar,Tor((0,.56,.32),.13,.03)); M.light('torso',(0,.56,.45),.5,.5*(1+s.gl),col)
    M.add('root',mt,Ell((0,0,0),(.25,.14,.2))); M.add('root',ar,Poly([(-.12,.1),(.12,.1),(.07,-.1),(0,-.18),(-.07,-.1)],.03,(0,0,.2)))
    M.add('head',ar if not piel else pl,[Ell((0,.08,0),(.17,.18,.17)),Box((0,0,.06),(.12,.08,.1),.03)],.03); M.add('head',mt,Box((0,.08,.14),(.13,.03,.04),.01)); ojos(M,'head',.08,.065,.17,gl,(.036,.018,.02),.25,False)
    for n,k in (('L',-1),('R',1)):
        M.add('sh'+n,mt,Ell((k*.04,.02,0),(.25,.21,.25))); M.add('sh'+n,ar,Ell((k*.08,.12,0),(.17,.13,.19))); M.add('sh'+n,ar,[Tor((k*.04,-.06,0),.235,.035,None,Rx(np.pi/2)@Ry(k*.3)),Cap((k*.04,.22,-.1),(k*.04,.22,.12),.035,.035)]); M.add('sh'+n,gl,Ell((k*.16,.06,.17),(.045,.045,.03)),0,e=.55)
        M.add('up'+n,mt,Cap((0,-.04,0),(0,-.32,0),.1,.09)); M.add('fo'+n,ar,[Cone((0,-.44,0),(0,-.02,0),.2,.14)]); M.add('fo'+n,mt,[Tor((0,-.12,0),.17,.03,None,Rx(np.pi/2)),Tor((0,-.42,0),.19,.035,None,Rx(np.pi/2))]); M.add('ha'+n,pl,Ell((0,-.05,.01),(.14,.12,.13))); dedos(M,'ha'+n,pl,k,1.1,None,3)
        M.add('th'+n,mt,Cap((0,-.02,0),(0,-.22,0),.14,.12)); M.add('sn'+n,ar,Ell((0,.0,.1),(.09,.1,.07))); M.add('sn'+n,ar if not piel else pl,Cone((0,-.24,0),(0,0,0),.17,.13)); M.add('sn'+n,pl,Ell((0,-.27,.06),(.18,.1,.23))); M.add('sn'+n,ar,Tor((0,-.2,0),.165,.025,None,Rx(np.pi/2)))
@modelo('centinela_escalon')
def f(M,s):
    mat('piedra','3a2a24 5a463a 806a56 a88f74 ccb494 e8d6b8 fbf2dc','stone'); mat('celest','2a9ab0 60d8e0 c0fff8 ffffff','glow'); mat('negro','0d0d14 1c1b25 302d38 4b4650 6f6769 9c9288 d6cbb4','metal'); mecha(M,s,'negro','celest',TEAL,'oro','piedra')
    M.add('head','oro',[Poly([(-.2,-.05),(-.22,.16),(-.12,.13),(-.1,.27),(0,.42),(.1,.27),(.12,.13),(.22,.16),(.2,-.05),(.1,.1),(-.1,.1)],.035,(0,.1,.14),None,None,-1.2),Ell((0,.16,-.03),(.19,.17,.18))]); M.add('head','celest',Ell((0,.26,.19),(.035,.05,.025)),0,e=.8); M.add('head','oro',Cap((0,.1,.18),(0,-.05,.2),.025,.012))
@modelo('coloso_umbrio')
def f(M,s):
    mat('umbr','0c0a16 19152a 2a2442 40385e 5d547e 8278a2 b4accc','stone'); mat('vio','4a10a0 8a30e8 c070ff f0c8ff ffffff','glow'); T=dict(w=1.05,hy=.84,hz=.14); golem(M,s,T); roca(M,'umbr',T,50,crack=('vio',4.6,.05+.03*s.gl,.5))
    M.add('head','umbr',[Rock((0,.08,0),(.22,.2,.2),None,2),Rock((0,-.02,.1),(.17,.1,.12),None,4)]); ojos(M,'head',.06,.085,.2,'vio',(.05,.022,.03),.35); M.add('head','vio',Cry((0,.14,.04),(0,.56,-.02),.1),0,e=.55); [M.add('head','amat',Cry((x,.16,-.03),(x*1.7,.4,-.06),.07)) for x in (-.13,.13)]
    M.add('torso','vio',Dia((0,.58,.36),(.1,.15,.09)),0,e=.7); M.light('torso',(0,.58,.5),.5,.6*(1+s.gl),PUR)
    for n,k in (('L',-1),('R',1)): M.add('fo'+n,'vio',Rock((k*.14,-.2,.08),(.07,.09,.07),None,3),0,e=.45); M.add('sn'+n,'vio',Rock((0,-.02,.14),(.07,.08,.05),None,3),0,e=.45); M.add('sh'+n,'amat',Cry((k*.1,.14,-.02),(k*.2,.38,-.04),.08))
@modelo('slime_gema_rey')
def f(M,s):
    mat('grava','18181e 2a2b33 40424c 5c5f6a 7f838d a6aab0 d2d5d6','stone'); mat('turq','0c4a50 12787a 1fa89a 45d4b8 8cf0d4 ccffee ffffff','crys'); mat('turg','18a898 50e8c8 b8ffec ffffff','glow'); T=dict(w=1.12,sx=.6,hy=.76,hz=.18,arm=1.05); golem(M,s,T); roca(M,'grava',T,70)
    M.add('head','grava',Rock((0,.05,0),(.2,.17,.18),None,2)); ojos(M,'head',.05,.08,.18,'turg',(.045,.022,.03),.3); M.add('head','turq',Cry((0,.1,-.05),(0,.88,-.1),.22,m=.5))
    for x,h,z in ((-.3,.5,-.08),(.3,.5,-.08),(-.14,.42,-.24),(.14,.42,-.24)): M.add('torso','turq',Cry((x*.85,.76,z),(x*1.5,.8+h,z-.05),.13,m=.5))
    M.add('torso','turg',Dia((0,.55,.35),(.14,.17,.1)),0,e=.65); M.light('torso',(0,.55,.5),.55,.45*(1+s.gl),TEAL)
    for n,k in (('L',-1),('R',1)): M.add('sh'+n,'turq',Cry((k*.06,.08,0),(k*.3,.44,0),.16,m=.5)); M.add('fo'+n,'turq',[Cry((k*.1,-.22,0),(k*.26,.18,0),.11,m=.45),Cry((k*.12,-.36,.05),(k*.34,-.1,.05),.08)]); [M.add('ha'+n,'turq',Cry((x,-.12,.1),(x*1.2,-.42,.16),.055)) for x in (-.12,-.04,.05,.13)]; [M.add('sn'+n,'turq',Cry((x,-.32,.16),(x*1.3,-.31,.4),.06)) for x in (-.1,0,.1)]
@modelo('golem_telar')
def f(M,s):
    mat('marfil','4a3a40 74606a a08c86 c8b49a e6d6b8 f8eed6 fffcf0','bone'); T=dict(w=.95,sx=.62,hy=.92,hz=.03,hip=.36,arm=.85,lx=.24,fs=1.25,sp=.4); golem(M,s,T); mat('violg','5a28b8 9a60ff d8b8ff ffffff','orb')
    M.add('torso','marfil',Ell((0,.42,0),(.5,.44,.45)),0,crack=('oro',2.6,.05,.75)); M.add('torso','violg',Ell((0,.46,.4),(.12,.12,.08))); M.add('torso','oro',Tor((0,.46,.42),.145,.03)); M.light('torso',(0,.46,.6),.4,.4*(1+s.gl),PUR); M.add('torso','oro',Tor((0,.8,0),.24,.03,None,Rx(np.pi/2)))
    M.add('head','marfil',Ell((0,.1,0),(.27,.21,.25))); M.add('head','oro',Tor((0,.02,0),.265,.022,None,Rx(np.pi/2))); M.add('head','oro',[Cap((0,.3,-.08),(0,.2,.2),.02,.02)]); [M.add('head','violg',Ell((x,y,z),(r,r,r*.7))) for x,y,z,r in ((0,.03,.26,.055),(-.14,.11,.215,.045),(.14,.11,.215,.045))]
    for n,k in (('L',-1),('R',1)): M.add('sh'+n,'amat',Ell((k*.02,.0,0),(.18,.17,.18))); M.add('sh'+n,'oro',Tor((k*.02,-.03,0),.18,.028,None,Rx(np.pi/2)@Ry(k*.3))); M.add('up'+n,'hierro',Cap((0,-.05,0),(0,-.3,0),.075,.075)); M.add('fo'+n,'oro',Tor((0,-.06,0),.13,.035,None,Rx(np.pi/2))); M.add('fo'+n,'marfil',Ell((0,-.24,0),(.18,.23,.18))); M.add('ha'+n,'marfil',Ell((0,-.02,.0),(.13,.1,.12))); dedos(M,'ha'+n,'marfil',k,1.15,None,2); M.add('th'+n,'hierro',Cap((0,0,0),(0,-.2,0),.08,.08)); M.add('sn'+n,'marfil',Ell((0,-.18,.02),(.15,.2,.17))); M.add('sn'+n,'amat',Ell((0,-.02,.05),(.1,.08,.1))); M.add('sn'+n,'oro',Tor((0,-.05,.01),.125,.022,None,Rx(np.pi/2)))
