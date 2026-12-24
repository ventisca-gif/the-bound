from comun import *
# ---- mar ----
def tiburon(M,s,mt,vi,h=.8,ojm='ojg',S=1.):
    M.bone('b','w',(0,h+.05*s.sn(0)+.1*s.wind-.1*s.hit,.6*s.hit-.15*s.wind-.1*s.hurt),Rx(-.4*s.wind+.25*s.hit)@Ry(.1*s.sn(0))*S); sw=.22*np.sin(s.t*1)*(1 if s.a!='idle' else .6)
    ab=.35+.75*s.wind+.35*s.hit*(s.i<5)-.35*s.hit*(s.i>4); M.add('b',mt,[Ell((0,.02,.05),(.29,.32,.5)),Cap((0,.06,.35),(0,.05,.84),.235,.1)],.12,0); M.add('b',vi,[Ell((0,-.12,.05),(.25,.24,.44))],0)
    M.add('b','boca',Cap((0,-.1,.34),(0,-.06,.74),.17,.07)); j=M.bone('jw','b',(0,-.13,.3),Rx(.12+ab*.62)); M.add(j,vi,Cap((0,-.05,.04),(0,-.02,.42),.15,.075)); M.add(j,'boca',Cap((0,.03,.08),(0,.04,.4),.11,.045))
    for t in np.linspace(0,1,5):
        for k in (-1,1): x=k*(.19-.11*t); z=.42+.4*t; M.add('b','colm',Cap((x,-.05+.02*t,z),(x*.96,-.17+.02*t,z+.01),.032,.004)); M.add(j,'colm',Cap((x*.72,.02,.1+.32*t),(x*.72,.12,.11+.32*t),.026,.004))
    for k in (-1,1): M.add('b','tinta',Ell((k*.2,.12,.56),(.03,.062,.075))); M.add('b',ojm,Ell((k*.222,.12,.57),(.025,.042,.052)),0,e=.8); M.add('b','tinta',[Cap((k*.285,.1-.0*i,.24-.075*i),(k*.282,-.07,.22-.075*i),.012,.012) for i in range(3)])
    t1=M.bone('t1','b',(0,.02,-.3),Ry(sw)); M.add(t1,mt,Cap((0,0,.05),(0,.02,-.42),.24,.12),0); t2=M.bone('t2',t1,(0,.02,-.42),Ry(sw*1.4)); M.add(t2,mt,Cap((0,0,.03),(0,.02,-.25),.115,.06),0)
    F=Ry(np.pi/2); M.add('b',mt,Poly([(.16,0),(-.14,0),(-.24,.5),(-.08,.38)],.028,(0,.26,.06),F,None,0,0,.01)); M.add(t2,mt,Poly([(-.0,-.03),(.02,.07),(.3,.44),(.16,.08),(.13,-.02),(.24,-.3),(.08,-.16)],.026,(0,.02,-.2),F,None,0,0,.01))
    for k in (-1,1): f_=M.bone(f'al{k}','b',(k*.24,-.12,.2),Rz(-k*(.45+.2*s.sn(1)))@Ry(k*.5)); M.add(f_,mt,Ell((k*.24,0,-.05),(.3,.03,.12)))
    return t2
@modelo('tiburon_espectral',fitdir='left')
def f(M,s):
    mat('tibe','071226 0e2448 1a4070 2c669c 509cc8 90d4ec d8f8ff','skin'); mat('tibv','3a6a94 6ca8cc a4d8ec dcf8ff ffffff','skin'); mat('fant','1a88b8 48c8f0 a0f0ff f0ffff','glow'); t=tiburon(M,s,'tibe','tibv')
    for i in range(6): u=(s.u+i/6)%1; x,y=[(-.2,.3),(.2,.32),(0,.5),(-.25,-.1),(.25,-.05),(0,.2)][i]; M.add('b','fant',Cap((x,y+.12*u,-.1-.75*u),(x*1.1,y+.2+.15*u,-.3-.85*u),.05*(1-u*.7),.008),0,e=.5)
    M.light('b',(0,.2,.2),.8,.25+.3*s.gl,AZU)
@modelo('leviatan',fitdir='left')
def f(M,s):
    mat('lev','081426 122642 1f3f62 336084 5a8caa 94bccc d8ecec','skin'); mat('levv','4a5a68 7c909c b0c2c8 dceaea ffffff','skin'); mat('tabl','2a160e 4e2c1a 78482a a06c40 cc9a62','wood'); mat('algas','18301c 2e5228 507a34 7ca048 b0cc70','moss'); tiburon(M,s,'lev','levv',.95,'ojg',1.15)
    for x in (-.17,0,.17): M.add('b','tabl',Box((x,.34,-.02),(.075,.03,.36),.01,None,Rx(.05)),0,.012,14)
    M.add('b','tabl',[Box((k*.27,.38,-.02),(.025,.1,.36),.01) for k in (-1,1)],0,.012,14); M.add('b','tabl',[Cap((0,.34,.05),(.04,1.0,.0),.045,.03),Cap((-.3,.82,.02),(.36,.88,.02),.028,.022),Cap((0,.34,-.28),(-.05,.74,-.34),.038,.028),Cap((-.2,.62,-.32),(.16,.66,-.32),.022,.018)],0,.01,14); M.add('b','cuero',[Cap((.34,.88,.02),(.2,.38,.3),.01,.01),Cap((-.29,.82,.02),(-.22,.38,.3),.01,.01),Cap((.03,.96,0),(-.03,.72,-.33),.01,.01)])
    M.add('b','algas',[Ell((.1,.33,.32),(.17,.05,.13)),Ell((-.2,.22,-.2),(.1,.08,.16))],0,.03,14); M.add('b','algas',[Cap((x,.8,.02),(x+.02,.62+.05*(i%2),.03),.022,.005) for i,x in enumerate((-.22,-.1,.16,.26))])
    a=.12*s.sn(0); c=M.bone('an','b',(.2,-.12,.62),Rz(a)@Rx(.3*s.hit)); M.add(c,'hierro',[Tor((0,-.06-.075*i,0),.03,.012,None,Ry(np.pi/2*(i%2))) for i in range(5)]); M.add(c,'hierro',[Cap((0,-.42,0),(0,-.7,0),.028,.028),Cap((-.08,-.48,0),(.08,-.48,0),.02,.02)]+chain(lambda t:((t-.5)*.4,-.72+.6*(t-.5)**2,0),6,.03,.03),.01)
@modelo('medusa_tormenta')
def f(M,s):
    mat('med','10101f 1e1f3a 33355a 4e5180 7378aa a2a9d2 d4dcf2','cloud'); mat('chis','2a7ad8 60c0ff c0f0ff ffffff','glow'); mat('tent','5a4ca0 8c80d0 bcb4f0 e8e4ff','wet'); p=np.sin(s.t); h=.86+.06*p+.15*s.wind-.12*s.hit; M.bone('b','w',(0,h,.4*s.hit-.1*s.wind),Rx(.25*s.hit)); q=1+.06*p-.1*s.wind+.12*s.hit
    M.add('b','med',[Ell((0,.12,0),(.42*q,.28/q,.4*q)),Ell((-.34*q,.02,.06),(.2,.17,.2)),Ell((.34*q,.02,.06),(.2,.17,.2)),Ell((0,.0,.3*q),(.24,.16,.16)),Ell((0,.0,-.3*q),(.24,.16,.16)),Ell((-.18,.26,.06),(.2,.17,.2)),Ell((.2,.24,.02),(.2,.17,.2))],.04)
    M.add('b','chis',[Cap((-.02,.4,.2),(.07,.24,.37),.02,.022),Cap((.07,.24,.37),(-.05,.16,.41),.02,.02),Cap((-.05,.16,.41),(.03,-.02,.46),.02,.008),Cap((-.26,.2,.24),(-.34,.06,.27),.016,.016),Cap((-.34,.06,.27),(-.28,-.04,.28),.016,.006),Cap((.3,.18,.24),(.36,.02,.26),.016,.006)],0,e=.7+.2*s.gl); ojos(M,'b',[(.13,.02,.455,.035,.045)],'chis',.9); M.light('b',(0,0,.5),.8,.35+.4*s.gl,AZU)
    for i in range(9):
        a=i/9*TAU+.2; r=.27+.1*(i%2); L=.6+.16*(i%3==0); f_=lambda t,a=a,r=r,i=i,L=L:(np.sin(a)*(r+.16*t+.07*np.sin(t*8-s.t+i)+(.25*s.hit+.12*s.wind)*t),-.06-L*t,np.cos(a)*(r+.16*t+.07*np.sin(t*8-s.t+i))+(.35*s.hit)*t); M.add('b','chis' if i%3==0 else 'tent',chain(f_,8,.05,.014),.01,e=.45)
@modelo('kraken')
def f(M,s):
    mat('krak','12071a 220d34 381852 542876 74409a 9c68be d0aee4','wet'); mat('vent','6a4478 a074a8 d0a8cc f0d8e8','wet'); mat('krakm','8a50b4 a870cc','skin'); mat('agua','1a6a80 3aa4b4 8adcdc e4fffa','glass'); q=.04*s.sn(0); M.bone('b','w',(0,.5+q+.1*s.wind,.15*s.hit-.1*s.wind),Rx(-.12*s.wind+.2*s.hit)); M.add('b','krak',[Ell((0,.5,-.08),(.46,.52+q,.46)),Ell((0,.08,.04),(.36,.3,.34))],.16,0,9,spots=('krakm',4.2,.2,.5))
    for k in (-1,1): M.add('b','blanco',Ell((k*.16,.14,.31),(.09,.085,.06),None,Rz(-k*.3))); M.add('b','tinta',Ell((k*.145,.135,.36),(.028,.05,.025))); M.add('b','krak',Cap((k*.04,.2,.37),(k*.27,.29,.27),.045,.04))
    ns=[(-2.5,1,.95),(-1.75,1,1.0),(-1.0,0,.85),(-.4,0,.75),(.4,0,.75),(1.0,0,.85),(1.75,1,1.0),(2.5,1,.95)]
    for i,(a,up,L) in enumerate(ns):
        d=V(np.sin(a),0,np.cos(a)); ph=s.t+i*1.3; w=.07*np.sin(ph); front=abs(a)<1.2; lift=(1.0*s.wind*(front or up)+.25*s.hit*front); rea=.5*s.hit*front
        def f_(t,d=d,up=up,L=L,w=w,lift=lift,rea=rea,ph=ph):
            r=.24+L*(.75 if up else .72)*np.sin(t*1.6)*(1-.25*up*t)+rea*t; y=-.14-.3*np.sin(min(t*2.6,1.57))+(up*(1.25*max(0,t-.3)**1.1) if up else .1*max(0,t-.6))+lift*t*t*.9; c=.13*np.sin(t*6+ph)*t; tw=np.array([d[2],0,-d[0]]); p_=d*r+tw*(c+.12*up*np.sin(t*5)*np.sign(d[0])); return (p_[0],max(y,-.45),p_[2])
        M.add('b','krak',chain(f_,13,.14,.026),.02); [M.add('b','vent',Ell(tuple(V(*f_(t))+(V(0,.05,.09) if not up else V(-np.sign(d[0])*.05,.02,.1))*(1-.55*t)),(.055*(1-.45*t),)*3)) for t in np.linspace(.32,.92,6)]
    M.add('b','agua',[Cap((np.cos(a)*.92,-.46,np.sin(a)*.62),(np.cos(a)*1.0,-.38+.1*(((i*7)%5)/5)*abs(np.sin(s.t+i)),np.sin(a)*.68),.06,.02) for i,a in enumerate(np.linspace(0,TAU,17)[:-1])])
def rana(M,s,mt,vi,ojm,h=.42):
    j=max(0,s.st)*.2*s.wk+.32*s.wind*(s.i in(2,3)); M.bone('b','w',(0,h+j+.02*s.br-.08*s.wind*(s.i<2),.45*s.hit-.1*s.wind),Rx(-.12-.2*s.wk*s.st-.15*s.wind+.25*s.hit)); M.add('b',mt,[Ell((0,0,-.04),(.44,.38,.4)),Ell((0,.16,.1),(.38,.27,.32))],.12,.008,8); M.add('b',vi,[Ell((0,-.1,.1),(.37,.29,.31)),Ell((0,.05+.03*s.br,.17),(.3,.14,.25))],.08)
    M.add('b','tinta',chain(lambda t:((t-.5)*.68,.13-.06*np.sin(t*np.pi)*-1-.06,.36*np.cos((t-.5)*2.1)+.07),10,.014,.014)) if s.hit<.5 else M.add('b','boca',Ell((0,.08,.34),(.22,.1,.1)))
    if s.hit>.5: M.add('b','lengua',chain(lambda t:(0,.06+.1*np.sin(t*3),.36+.62*t),6,.07,.09),.02)
    for k in (-1,1):
        M.add('b',mt,Ell((k*.22,.36,.14),(.12,.12,.12))); M.add('b',ojm,Ell((k*.225,.37,.2),(.095,.095,.075))); M.add('b','tinta',Ell((k*.225,.37,.265),(.035,.055,.025))); 
        f=M.bone(f'f{k}','w',(k*.36,0,.3+.45*s.hit*(s.i<7)),I3); y=.0+j*.8; E=loc(M,'b',(k*.38,.07+y,.3+.4*s.hit)); M.add('b',mt,[Cap((k*.3,-.04,.16),(k*.44,-.14,.22),.11,.08),Cap((k*.44,-.14,.22),tuple(E),.08,.06)],.03); [M.add('b',mt,Cap(tuple(E),tuple(E+V(a,-.03,.13-abs(a)*.5)),.045,.035)) for a in (-.1,0,.1)]
        E=loc(M,'b',(k*.52,.06+y*.7,.12+.25*s.hit)); M.add('b',mt,[Ell((k*.38,-.14,-.18),(.17,.24,.26)),Cap((k*.42,-.22,-.28),tuple(E),.1,.06)],.05); [M.add('b',mt,Cap(tuple(E),tuple(E+V(k*.1+a,-.02,.1)),.045,.035)) for a in (-.08,.0,.08)]
mat('lengua','c04868','wet')
@modelo('sapo_rey')
def f(M,s):
    mat('sapo','0a1e2e 123a4a 1e5e64 34867a 5cb48e 9adcae e0f8d8','wet'); mat('sapv','1a4e5c 2e7a80 50a49e 84ccb8 c0ecd4 f0fff0','wet'); mat('sapo_o','f0f4e0 fffff0 ffffff'); mat('aletm','241a44 3e3068 5e4e90 8878b8 bcb0e0','skin'); rana(M,s,'sapo','sapv','sapo_o'); M.add('b','sapv',[Ell((x,y,z),(r,r*.8,r)) for x,y,z,r in ((-.3,.26,-.1,.06),(.32,.2,-.12,.07),(.0,.34,-.2,.06),(-.12,.3,-.3,.05),(.16,.26,-.32,.05))])
    [M.add('b','aletm',Poly([(0,.12),(k*.26,.26),(k*.2,.1),(k*.3,.02),(k*.18,-.04),(k*.2,-.16),(0,-.12)],.018,(k*.38,.18,.04),Ry(k*.4))) for k in (-1,1)]; corona(M,'b',.42,.19,'amat',z=.0,h=.2)
@modelo('ix_sapo')
def f(M,s): mat('sapd','4a2408 80480e bc7c1c e8b038 fcd86c fff2b0 fffde8','metal'); mat('sapdv','8a5a20 c09040 ecc878 fff0bc','skin'); mat('turqm','1a98a8 5ce0dc d0fff8','crys'); rana(M,s,'sapd','sapdv','oja'); M.add('b','turqm',Dia((0,-.08,.42),(.08,.11,.05))); M.add('b','oro',Tor((0,-.08,.4),.115,.022)); [M.add('b','oro',Cry((x,.36,.0),(x*1.4,.62-abs(x)*.5,-.04),.05)) for x in (-.18,-.09,0,.09,.18)]
# ---- plantas y raíces ----
@modelo('ent')
def f(M,s):
    mat('corte','1e120c 38241a 5a3c26 7e5834 a47c4a c8a468 e8d094','bark'); mat('hoja','16280e 284414 44661c 688c28 94b43c c0d45c ecf09c','moss'); mat('liana','2a4a18 5a8424 9cc040 d0e878'); w,h=s.wind,s.hit; M.bone('b','w',(0,.0,.1*h),Rx(-.08*w+.14*h)@Rz(.03*s.st+.015*s.br))
    M.add('b','corte',[Cap((0,.1,0),(0,.62,0),.3,.23),Cap((0,.62,0),(0,1.0,-.02),.23,.26)],.08,.03,10); M.add('b','corte',[Cap((k*.1,.85,0),(k*.52,1.2,.02),.13,.08) for k in (-1,1)]+[Cap((0,.9,.0),(.06,1.3,-.08),.13,.08)],.06,.02,11)
    for i in range(10):
        a=i/10*TAU+.3; st=.06*np.sin(s.t+i*np.pi)*s.wk; f_=lambda t,a=a,i=i,st=st:(np.sin(a)*(.2+.62*t+.05*np.sin(t*6+i)),.2*(1-t)**2+.03+max(0,st)*np.sin(t*3),np.cos(a)*(.18+.5*t)+st+.05*np.cos(t*5+i)); M.add('w','corte',chain(f_,6,.13,.022),.03,.02,12)
    for k in (-1,1): M.add('b','tinta',Ell((k*.1,.62,.2),(.055,.06,.05))); M.add('b','oja',Ell((k*.1,.62,.24),(.03,.036,.02)),0,e=.8); M.add('b','corte',Cap((k*.03,.7,.23),(k*.18,.74,.18),.035,.03),0,.01,12)
    M.add('b','corte',Cap((0,.6,.22),(0,.5,.27),.04,.05)); M.add('b','tinta',Ell((0,.38,.265),(.075,.03+.05*h,.03)))
    L=[(0,1.62,-.05,.46,.3),(-.46,1.48,.02,.4,.27),(.48,1.46,.02,.4,.27),(-.84,1.28,.0,.28,.2),(.86,1.26,.0,.28,.2),(-.24,1.4,.36,.36,.24),(.28,1.38,.36,.36,.24),(-.3,1.42,-.4,.38,.25),(.3,1.42,-.4,.38,.25),(0,1.28,.46,.26,.18)]
    c=M.bone('co','b',(0,0,0),Rz(.03*s.sn(0))@Rx(-.05*w+.07*h)); [M.add(c,'hoja',Ell((x,y+.012*s.sn(i),z),(r,q,r*.92)),0,.07,9) for i,(x,y,z,r,q) in enumerate(L)]
    [M.add(c,'liana',[Cap((x,1.24,z),(x+.03*s.sn(i),1.02,z),.02,.018),Cap((x+.03*s.sn(i),1.02,z),(x+.05*s.sn(i),.98-l,z),.018,.006)]) for i,(x,z,l) in enumerate(((-.94,.1,.2),(-.72,.2,.32),(-.5,.36,.18),(.52,.36,.22),(.74,.2,.34),(.96,.1,.16),(-.62,-.3,.2),(.62,-.3,.25)))]
    for k in (-1,1):   # brazos de rama
        up=1.9*w+.9*h*1; d=M.bone(f'br{k}','b',(k*.26,.78,.08),Rx(-up)@Rz(k*(.75-.3*h))); M.add(d,'corte',[Cap((0,0,0),(0,-.4,.02),.09,.07),Cap((0,-.4,.02),(k*.02,-.66,.14),.07,.08)],.03,.02,12); [M.add(d,'corte',Cap((k*.02+x,-.66,.15),(k*.02+x*1.9,-.86,.22),.035,.01)) for x in (-.07,0,.07)]
@modelo('micelio_madre')
def f(M,s):
    mat('somb','220a3c 3c1660 5c2888 7c40a8 9e60c4 c08cdc e8c4f4','skin'); mat('tall','4a3a50 7a6678 ac989c d8c8bc f4ead8 fffcf0','bone'); mat('raiz','2a1c38 4a3658 725a7c a08aa4 ccbcc8','bark'); w,h=s.wind,s.hit; M.bone('b','w',(0,0,.08*h),Rz(.035*s.st+.015*s.br)@Rx(-.1*w+.16*h)); sq=1+.05*s.br-.08*w+.08*h
    M.add('b','tall',[Cap((0,.08,0),(0,.8,0),.27,.17)],.05,.02,9); ojo(M,'b',.09,.42,.2,.035); M.add('b','tinta',Ell((0,.33,.235),(.04,.012+.05*h,.02))); c=M.bone('so','b',(0,.86,0),Rz(.04*s.sn(0))); M.add(c,'somb',[Ell((0,.08,0),(.88*sq,.42/sq,.82*sq)),Ell((0,.3,0),(.45*sq,.32/sq,.42*sq))],.2,0,9); M.add(c,'tall',[Ell((0,-.03,0),(.74*sq,.12,.7*sq))]); [M.add(c,'lunar',Ell((np.sin(a)*q*.88*sq,.08+(.42*np.sqrt(max(0,1-q*q))+.2*max(0,1-q*1.9))/sq,np.cos(a)*q*.82*sq),(r,r*.5+.02,r))) for a,q,r in [(0,.0,.12)]+[(j*TAU/5+.5,.42,.105+.02*(j%2)) for j in range(5)]+[(j*TAU/9,.78,.085+.02*(j%2)) for j in range(9)]]
    for i,(x,z,r,hh) in enumerate(((-.5,.38,.17,.34),(.52,.4,.18,.3),(-.74,.05,.15,.28),(.78,.02,.16,.32),(-.28,.56,.12,.2),(.24,.6,.11,.18),(-.55,-.35,.15,.3),(.55,-.35,.15,.3))): y=hh+.02*s.sn(i); M.add('w','tall',Cap((x,.02,z),(x,y,z),.055,.045)); M.add('w','somb',Ell((x,y+.03,z),(r,r*.6,r))); M.add('w','lunar',[Ell((x+r*.4,y+.09,z+r*.5),(r*.2,)*3),Ell((x-r*.4,y+.08,z+r*.6),(r*.22,)*3)])
    [M.add('w','raiz',chain(lambda t,a=a,i=i:(np.sin(a)*(.2+.72*t+.05*np.sin(t*7+i)),.17*(1-t)**2+.02,np.cos(a)*(.18+.52*t)+.06*np.cos(t*6+i)),6,.1,.02),.02,.015,12) for i,a in enumerate(np.linspace(0,TAU,12)[:-1])]
    if h>.2 or w>.9: mat('espo','c050d8 e888f0 ffd0ff','glow'); [M.add(c,'espo',Ell((np.sin(i*2.4)*(.5+.5*h),-.2-.12*(i%3)+.2*h,np.cos(i*2.4)*(.5+.5*h)),(.035,)*3),0,e=.7) for i in range(12)]
@modelo('flor_devoradora')
def f(M,s):
    mat('peta','5a0c2c 8e1840 c42c5a ec5078 fc8a9c ffc8cc','wet'); mat('petd','420a20 6a1030 941c40 bc3454','wet'); mat('hojv','12300e 244e14 3e741e 62a02e 98cc50 d0ec90','skin'); w,h=s.wind,s.hit; ab=.75+.35*w-1.*h*(s.i<6)
    M.add('w','hojv',chain(lambda t:(.05*np.sin(t*4+s.t*.5),.0+.52*t,-.08*np.sin(t*3)*(1+w)),6,.1,.085),.02,.01,9); M.bone('hd','w',(.03*s.sn(0),.72+.05*w-.08*h,-.12*w+.34*h),Rx(-.15-.35*w+.3*h)@Rz(.06*s.sn(0)))
    for i in range(9): a=i/9*TAU; R=Rz(-a); M.add('hd','peta',Ell(tuple(R@V(0,.36,-.06)),(.16,.22,.05),None,R@Rx(-.35)),0,.012,8)
    for i in range(9): a=(i+.5)/9*TAU; R=Rz(-a); M.add('hd','petd',Ell(tuple(R@V(0,.36,-.13)),(.17,.24,.05),None,R@Rx(-.2)),0,.012,8)
    M.add('hd','peta',Ell((0,0,-.1),(.3,.3,.2))); mat('fauce','16040a 2c0812 4a0e1c 701828','wet'); M.add('hd','fauce',Ell((0,0,.04),(.24,.22,.12)))
    for sg_ in (1,-1):
        j=M.bone(f'j{sg_}','hd',(0,0,.0),Rx(-sg_*(.2+ab*.62))); M.add(j,'peta',Ell((0,sg_*.12,.14),(.32,.13,.24))); M.add(j,'boca',Ell((0,sg_*.045,.14),(.27,.07,.2))); [M.add(j,'colm',Cap((np.sin(a)*.27,sg_*.06,.12+np.cos(a)*.21),(np.sin(a)*.25,-sg_*.06,.12+np.cos(a)*.21),.034,.004)) for a in np.linspace(-1.35,1.35,7)]
    for i in range(6): a=i/6*TAU+.5; sw=.05*s.sn(i); M.add('w','hojv',[Ell((np.sin(a)*.36,.08+sw*.5,np.cos(a)*.3),(.12,.045,.3),None,Ry(a)@Rx(-.3))],0,.01,9,veta=1)
    [M.add('w','hojv',chain(lambda t,k=k:(k*(.1+.5*np.sin(t*2.4)),.12+.28*t+(.5*w+.1*h)*t,.1+.1*np.sin(t*4+s.t)+.55*h*t),8,.05,.015),.01) for k in (-1,1)]
# ---- gusano y serpiente ----
@modelo('gusano_roca')
def f(M,s):
    mat('gusp','2a1e18 4a382c 6e5640 947858 ba9e78 dcc6a0 f6ead0','stone'); mat('vert','243a16 48662a 7c9a40 b4c86c','moss'); w,h=s.wind,s.hit; sw=.08*s.sn(0); f_=lambda t:V(sw*t*t*2,.0+1.02*np.sin(t*1.75)*(1+.12*w-.2*h),-.32+.02*t+(.62+.5*h-.4*w)*max(t,0)**2.4)
    for i in range(9): t=i/8; P=f_(t); d=f_(min(t+.06,1.06))-f_(t-.06); M.add('w','gusp',Cone(tuple(P-d/ln(d)*.11),tuple(P+d/ln(d)*.1),.37-.012*i,.3-.012*i,None,.012,8,i),0,.02,9,top=('vert',1.12))
    P=f_(1.); d=f_(1.05)-f_(.95); R=look(d); M.bone('hd','w',tuple(P+d/ln(d)*.08),R@Rx(np.pi/2)@Rx(0)); op=1+.25*w+.3*h; Rr=I3
    B=M.B['hd'][0]; z=B@V(0,0,1); 
    if z@(d/ln(d))<0: M.B['hd']=(B@Ry(np.pi),M.B['hd'][1])
    M.add('hd','boca',Ell((0,0,.06),(.24*op,.24*op,.1))); M.add('hd','tinta',Ell((0,0,.12),(.13*op,.13*op,.08))); [M.add('hd','gusp',Rock((np.sin(a)*.3*op,np.cos(a)*.3*op,.05),(.12,.12,.12),None,i),0,.01) for i,a in enumerate(np.linspace(0,TAU,11)[:-1])]; [M.add('hd','colm',Cap((np.sin(a)*.24*op,np.cos(a)*.24*op,.13),(np.sin(a)*.11*op,np.cos(a)*.11*op,.2),.045,.005)) for a in np.linspace(0,TAU,11)[:-1]]
    [M.add('w','gusp',Rock((np.sin(a)*(.5+.07*(i%2)),.08,-.3+np.cos(a)*(.42+.05*(i%3))),(.15+.05*(i%3==0),.13+.04*(i%2),.14),None,i+20),0,.01) for i,a in enumerate(np.linspace(0,TAU,12)[:-1])]
@modelo('ix_serpiente',fitdir='left')
def f(M,s):
    mat('serp','06281c 0e4a30 1a7448 34a05e 6cc87c b4e8a0 e8fcd4','scale'); mat('serv','8a5a20 c89440 f0cc74 fff0b4','horn'); mat('plur','6a0e1c a81c28 dc3c34 fc7850 ffc080','feather'); w,h=s.wind,s.hit; ph=s.t if s.a!='hurt' else 0
    f_=lambda t:V(.34*np.sin(t*7.5+ph)*(1-t)*(t<9),.13+max(0,t-.45)*1.75*(1+.1*w-.25*h),-.42+.85*np.cos(t*3.3+.4)*-.55*(1-.4*t)+(.22*np.sin(max(0,t-.45)*5.6)*-1)+.6*h*max(0,t-.45)-.35*w*max(0,t-.45))
    M.add('w','serp',chain(lambda t:tuple(f_(t)),20,.05,.15,rf=lambda t:.05+.12*min(1,t*3)-.03*t),.02,.008,10); [M.add('w','serv',Ell(tuple(f_(t)+V(0,-.0,.095)),(.105,.05,.06))) for t in np.linspace(.55,.95,7)]; [M.add('w','plur',Cry(tuple(f_(t)+V(0,.03,-.09)),tuple(f_(t)+V(0,.14,-.34)),.06)) for t in (.55,.65,.75,.85,.95)]
    P=f_(1.); M.bone('hd','w',tuple(P+V(0,.08,.04)),Rx(-.15*w+.2*h)@Ry(.06*s.sn(0))*1.25); from modelos_04_bestias import morro; morro(M,'hd','serp',.24,(.15,.1),-.01,.08,.35+.8*w+.8*h,'tinta',dien='colm',cr=(.19,.17,.2)); M.add('hd','oro',chain(lambda t:(0,.08-.1*t*t,.1+.34*t),4,.06,.03),.01); ojos(M,'hd',[(.13,.08,.13,.05,.04)],'ojr'); [M.add('hd','plur' if i%2 else 'oro',Cry((np.sin(a)*.14,np.cos(a)*.14,-.06),(np.sin(a)*.42,np.cos(a)*.42+.04,-.24),.07)) for i,a in enumerate(np.linspace(-1.7,1.7,7))]; M.add('w','plur',[Cry(tuple(f_(0)),tuple(f_(0)+V(x,.12,-.24)),.05) for x in (-.12,0,.12)])
