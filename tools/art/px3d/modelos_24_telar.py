# 8.31: Nihil, el Ente Oscuro, y el Coloso del Telar (antes, un dibujo con una sola pose). Mismo diseño, esculpidos.
from comun import *
from modelos_23_lienya import mecha
H=np.pi/2; MAG=(235,80,255)
mat('nik','040208 0b0512 140a22 211036 341a54 5a2f88','cloth'); mat('niv','0c0418 1e0838 36105e 58189a 8a2cd0 d070ff','cloth'); mat('nis','1c0636 420e74 741cb4 a834e0 e068ff ffc0ff','plain'); mat('niz','0a0214 1c0838 3a1068 6418a8 a42ce4 f090ff','cloth'); mat('nim','a010c8 f040f8 ff9cff fff0ff','glow'); mat('nip','10041c 260a40 4c147c 8824c0 d850f8 ffb8ff','skin'); mat('nic','8a18b0 e048f0 ffb0ff ffffff ffffff','horn'); mat('nib','5a0c60 a01c98 e048c8 ff98e8','cloth'); mat('nio','3c0a5c 7a1ca8 c040e0 f890ff ffe0ff','metal'); mat('nir','160a24 2c1444 4c2474 8040b4 c884f4','stone')
def humo(M,s,b,p,az,L,w,al,rz,ph=0,mt='nis',n=15,on=.35):   # voluta que nace en p, ondea y acaba en caracol
    d=V(np.sin(az),0,np.cos(az)); q=V(*p); P=[q]; th=al
    for k in range(n):
        u=(k+1)/n; th=al+on*np.sin(u*6-s.t+ph)*(.4+u)+rz*max(0,u-.45)*5.5; q=q+L/n*(1-.4*u)*(d*np.cos(th)+V(0,1,0)*np.sin(th)); P.append(q)
    M.add(b,mt,[Cap(P[k],P[k+1],w*(1-(k/n)**1.6)+.006,w*(1-((k+1)/n)**1.6)+.006) for k in range(n)],.01)
@modelo('nihil',size=(192,196))
def f(M,s):
    M.tilt=.14; w,h=min(1.05,s.wind),s.hit; fl=.05*s.sn(0)+.08*w; k7=s.wk
    M.bone('b','w',(0,1.02+fl-.08*h,.24*h-.16*w-.1*s.hurt),Rx(.05+.14*k7+.26*h-.2*w-.22*s.hurt)@Rz(.03*s.sn(.5))); M.bone('hd','b',(0,.56,.1),Rx(-.03-.16*h+.12*w)@Rz(.05*s.sn(.9))*1.12)
    # túnica: masa oscura que se afila en una cola de humo, con jirones violetas
    M.add('b','nik',[Ell((0,.26,0),(.5,.34,.31)),Ell((0,-.06,0),(.37,.32,.26)),Ell((0,-.32,-.02),(.19,.24,.16))],.12,.012,7)
    tail=lambda t:(.2*np.sin(t*6.4+s.t)*t**.7,-.38-.62*t,-.03-.12*k7*t-.16*h*t+.07*np.cos(t*4.6+s.t)*t); M.add('b','niv',chain(tail,13,0,0,rf=lambda t:.15*(1-t)**.75+.008),.03); M.add('b','nis',chain(lambda t:tuple(V(*tail(t))+V(.09*np.cos(t*9+s.t),.0,.09*np.sin(t*9+s.t))*(1-t)),16,0,0,rf=lambda t:.032*(1-t)+.006),.0)
    for j in range(11):   # jirones de la túnica
        a=(j-5)*.56; q=1+.25*np.sin(j*2.7); c=M.bone(f'ji{j}','b',(np.sin(a)*.34,-.06,np.cos(a)*.24),Ry(a)@Rx(-.3-.08*s.sn(j)-.2*k7*max(0,-np.cos(a))-.2*w)); M.add(c,('niz','nik','niv')[j%3],Poly([(-.11,.1),(.11,.1),(.1,-.25*q),(.04,-.2*q),(.0,-.5*q),(-.06,-.24*q),(-.11,-.36*q)],.02,rnd=.006,bend=-.6),0,.008,8)
    # capa de los hombros: dos vueltas de tela rota
    for r,y,n,L,mt in ((.86,.3,17,.42,'niz'),(.72,.42,15,.38,'nik'),(.44,.54,11,.21,'niv')):
        for j in range(n):
            a=(j+.5*(mt=='nik'))*TAU/n; q=1+.3*np.sin(j*3.1+r*9)
            if r>.5 and np.cos(a)>.62: continue   # el manto se abre delante: se ve la estrella del pecho
            c=M.bone(f'cp{mt}{j}','b',(np.sin(a)*r*.62,y,np.cos(a)*r*.5),Ry(a)@Rx(-.78+.06*s.sn(j)-.25*w+.12*h)); M.add(c,mt,Poly([(-.13,.03),(.13,.03),(.15,-L*.7),(.07,-L*.6),(.03,-L*1.15*q),(-.06,-L*.68),(-.14,-L*.95*q)],.024,rnd=.008,bend=-.9),0,.008,8)
    M.add('b','nik',[Ell((0,.44,-.02),(.5,.15,.27)),Ell((0,.3,-.1),(.52,.2,.23))],.08,.012,8)
    # núcleo: estrella del vacío y sus rayos; estandartes con el rombo
    M.add('b','nio',Tor((0,.2,.3),.125,.02),0); M.add('b','nim',[Ell((0,.2,.295),(.08,.08,.05))]+[Cap((np.sin(a)*.09,.2+np.cos(a)*.09,.29),(np.sin(a)*L,.2+np.cos(a)*L,.275-.12*L),.011,.004) for a,L in [(q*TAU/8+.12*s.sn(q),.22 if q%2 else .34+.08*w) for q in range(8)]],0,e=.8); M.light('b',(0,.2,.5),.62,.6*(1+s.gl),MAG)
    for k in (-1,1):
        c=M.bone(f'es{k}','b',(k*.245,.31,.235),Ry(k*.42)@Rx(-.16-.12*h+.05*s.sn(k))); M.add(c,'nib',Poly([(-.052,0),(.052,0),(.054,-.34),(0,-.4),(-.054,-.34)],.014,rnd=0)); M.add(c,'nio',[Cap((-.062,0,.01),(.062,0,.01),.017,.017),Cap((k*.052,0,.01),(k*.053,-.33,.01),.008,.008),Cap((-k*.052,0,.01),(-k*.053,-.33,.01),.008,.008)]); M.add(c,'nim',Dia((0,-.17,.018),(.026,.05,.012)),0,e=.7)
    # capucha en punta con la cara en sombra: ojos y sonrisa de luz
    M.add('hd','niv',[Ell((0,.13,-.05),(.215,.23,.2)),Ell((0,.0,-.03),(.24,.14,.18))],.07,.008,8); M.add('hd','niv',chain(lambda t:(0,.3+.16*t,-.06-.2*t*t),6,.1,.02),.03); M.add('hd','nik',Ell((0,.1,.085),(.148,.175,.1)),0); M.add('hd','nis',[chain(lambda t,k=k:(k*(.02+.17*np.sin(t*2.3)),.33-.36*t,.15-.03*np.sin(t*3)),9,.02,.024) for k in (-1,1)],0)
    for k in (-1,1): M.add('hd','nim',Poly([(-.05,-.004),(.02,-.026),(.062,.034),(.012,.022)] if k>0 else [(.05,-.004),(-.02,-.026),(-.062,.034),(-.012,.022)],.014,(k*.064,.125,.178),Ry(k*.3),rnd=.002),0,e=.95)
    op=.012+.03*max(w*.6,h); M.add('hd','nim',[Cap((x0,.035+.9*x0*x0*3,.186-abs(x0)*.3),(x1,.035+.9*x1*x1*3,.186-abs(x1)*.3),op,op) for x0,x1 in zip(np.linspace(-.08,.08,7)[:-1],np.linspace(-.08,.08,7)[1:])],0,e=.9); M.add('hd','nik',[Cap((x,.02,.2-abs(x)*.3),(x,.085,.2-abs(x)*.3),.005,.005) for x in (-.05,-.017,.017,.05)],0)
    M.add('hd','nio',Dia((0,.29,.135),(.036,.055,.02))); M.light('hd',(0,.1,.32),.34,.4*(1+s.gl),MAG)
    # aro roto con pinchos y colgantes de luz
    c=M.bone('aro','b',(0,1.0+.02*s.sn(1),-.05),Rx(.16)@Ry(.12*s.sn(.3))); R_=.47
    M.add(c,'nio',[Cap((np.sin(a)*R_,0,np.cos(a)*R_),(np.sin(a+.21)*R_,0,np.cos(a+.21)*R_),.03,.03) for a in np.arange(0,TAU-.01,.2095)],0); M.add(c,'nim',[Cap((np.sin(a)*R_*.9,-.014,np.cos(a)*R_*.9),(np.sin(a+.21)*R_*.9,-.014,np.cos(a+.21)*R_*.9),.012,.012) for a in np.arange(0,TAU-.01,.2095)],0,e=.7)
    for j in range(9): a=j*TAU/9; g=1.5 if j==0 else 1; M.add(c,'nir',Cone((np.sin(a)*R_,.0,np.cos(a)*R_),(np.sin(a)*R_*1.16,.15*g,np.cos(a)*R_*1.16),.034,.004)); M.add(c,'nim',Cap((np.sin(a+.35)*R_,-.03,np.cos(a+.35)*R_),(np.sin(a+.35)*R_,-.09-.05*(j%3),np.cos(a+.35)*R_),.013,.006),0,e=.6)
    # brazos de sombra con garras: se abren a los lados y se cierran al frente
    for k in (-1,1):
        n='L' if k<0 else 'R'; o=.06*s.sn(k*.9); M.bone('ar'+n,'b',(k*.44,.36,.04),Rx(-.25-.55*w-1.05*h)@Rz(k*(.98+o+.75*w-.75*h))); M.bone('fo'+n,'ar'+n,(0,-.34,0),Rx(-.5+.25*h-.6*w)@Rz(-k*(.35-.75*w-.1*h))); M.bone('ma'+n,'fo'+n,(0,-.34,0),Rx(.2-.7*h+.55*w)@Rz(-k*.15)*1.2)
        M.add('ar'+n,'nik',Cap((0,.02,0),(0,-.32,0),.12,.085),.0,.01,8); M.add('fo'+n,'niv',Cone((0,-.3,0),(0,.05,0),.125,.09),0,.01,8); M.add('fo'+n,'nip',Cap((0,-.2,0),(0,-.34,0),.055,.045))
        for j in range(5): a=j*TAU/5; M.add('fo'+n,'niv',Poly([(-.05,.02),(.05,.02),(.02,-.17-.04*(j%2)),(-.02,-.1)],.016,(np.sin(a)*.1,-.27,np.cos(a)*.1),Ry(a)@Rx(-.2),rnd=.004),0)
        M.add('ma'+n,'nip',Ell((0,-.05,.01),(.075,.08,.05))); cu=.9*w-.5*h
        for u in (-1,-.35,.35,1): A=(u*.06,-.1,.02); B_=(u*.115,-.21,.05+.03*cu); C_=(u*.13,-.33,.09+.13*cu+.02); M.add('ma'+n,'nis',[Cap(A,B_,.028,.024)],.01); M.add('ma'+n,'nic',Cap(B_,C_,.024,.004),0)
        M.add('ma'+n,'nic',Cap((-k*.06,-.05,.04),(-k*.15,-.17,.1),.026,.004)); q=max(w*.8,h); q>.3 and (M.add('ma'+n,'nim',Ell((0,-.2,.12),(.075*q,)*3),0,e=.45),M.light('ma'+n,(0,-.2,.2),.5,.6*q,MAG))
    # volutas de humo a los lados y a la espalda
    for j,(k,az,y,L,ww,al,rz) in enumerate([(k,*q) for k in (-1,1) for q in ((1.3,.5,.82,.036,.85,1.35),(1.62,.3,.95,.04,.35,1.4),(2.2,.46,.95,.04,.8,-1.3),(1.4,.02,.85,.034,-.25,1.35),(2.6,.14,.85,.038,.1,1.35),(1.9,-.22,.7,.032,-.45,1.4))]): humo(M,s,'b',(np.sin(k*az)*.42,y,np.cos(az)*.24),k*az,L*(1+.15*w),ww,al,rz,j*1.4)
    # astillas del mundo que flotan alrededor
    for j in range(12): a=j*TAU/12+.35*np.sin(s.t+j)*.2; r=.62+.16*np.sin(j*2.9); y=.1+.95*((j*.37)%1)+.04*s.sn(j); M.add('w','nir' if j%3 else 'nim',Dia((np.sin(a)*r,.35+y,np.cos(a)*r*.8),(.026,.045+.02*(j%2),.022)),0)
mat('cok','0c0a14 1c1828 302a42 4a4262 6c628a 988cb8','stone'); mat('cop','14101e 2a2440 453c62 685c8c 9488b8 c4b8e0','stone'); mat('com','3a200e 70401a a8682a d89a48 f4cc80 fff0c0','wood'); mat('coh','a890d0 e0d0f8 ffffff','wrap'); mat('col','8a20e0 c070ff f0d0ff ffffff','glow')
@modelo('coloso_telar',size=(206,212))
def f(M,s):
    T=dict(w=1.,sx=.68,hy=.9,hz=.05,hip=.54,arm=.9,fs=1.3,sp=.36,lx=.27,hs=1.12,atk='pecho'); golem(M,s,T); w,h=min(1,s.wind),s.hit
    v=dict(crack=('col',2.2,.028,.55))
    # torso de obsidiana en placas, con el corazón del telar
    M.add('torso','cok',[Rock((-.27,.58,0),(.36,.32,.34),None,3),Rock((.27,.58,0),(.36,.32,.34),None,5),Rock((0,.6,.0),(.34,.34,.36),None,7)],.04); M.add('torso','cok',Rock((0,.2,0),(.33,.24,.28),None,9)); M.add('root','cop',Rock((0,.0,0),(.33,.17,.27),None,11))
    M.add('torso','cop',[Con((k*.25,.6,.24),[V(1,0,0),V(-1,0,0),V(0,1,.2),V(-k*.45,-1,0),V(k*.2,.0,1),V(0,0,-1)],[.17,.17,.17,.2,.13,.1],.3) for k in (-1,1)]); M.add('torso','com',[Cap((k*.05,.8,.33),(k*.42,.76,.27),.024,.024) for k in (-1,1)])
    M.add('torso','com',[Cap(a,b,.034,.034) for a,b in (((0,.72,.4),(-.17,.5,.4)),((-.17,.5,.4),(0,.24,.38)),((0,.24,.38),(.17,.5,.4)),((.17,.5,.4),(0,.72,.4)))],0); M.add('torso','cok',Dia((0,.49,.355),(.17,.23,.05)),0); M.add('torso','col',Dia((0,.49,.41),(.095+.015*w,.15+.02*w,.07)),0,e=.75); M.light('torso',(0,.49,.66),.65,.6*(1+s.gl),PUR)
    M.add('torso','coh',[Cap((k*.16,.5+y,.41),(k*.42,.52+y*2.4,.3),.009,.009) for k in (-1,1) for y in (-.05,.02,.09)],0)
    # urdimbre tejida en la espalda
    M.add('torso','com',[Box((0,.75,-.37),(.3,.03,.03),.01),Box((0,.3,-.34),(.26,.03,.03),.01)]); M.add('torso','coh',[Cap((x,.74,-.385),(x*.9,.31,-.355),.011,.011) for x in np.linspace(-.24,.24,7)],0); M.add('torso','col',[Cap((-.25,y,-.39+.03*(.75-y)*2),(.25,y,-.39+.03*(.75-y)*2),.012,.012) for y in (.4,.47,.54)],0,e=.5)
    # cabeza facetada con ranura de luz
    M.add('head','cok',Con((0,.12,0),[V(1,0,0),V(-1,0,0),V(0,1,0),V(0,-1,.1),V(0,0,1),V(0,0,-1),V(.8,.8,.1),V(-.8,.8,.1),V(.8,-.7,.2),V(-.8,-.7,.2),V(.7,0,.7),V(-.7,0,.7)],[.25,.25,.21,.19,.22,.21,.31,.31,.29,.29,.31,.31],.4)); M.add('head','tinta',Box((0,.13,.2),(.17,.045,.04),.01)); M.add('head','col',[Box((k*.085,.13,.232),(.052,.02,.014),.004) for k in (-1,1)],0,e=.95); M.light('head',(0,.13,.4),.35,.4*(1+s.gl),PUR)
    M.add('head','com',[Cap((-.2,.235,.205),(0,.2,.235),.02,.02),Cap((.2,.235,.205),(0,.2,.235),.02,.02),Cap((-.08,.0,.215),(.0,-.03,.225),.012,.012),Cap((.08,.0,.215),(.0,-.03,.225),.012,.012)]); M.add('head','cop',Con((0,-.06,.1),[V(1,0,.2),V(-1,0,.2),V(0,1,0),V(0,-1,0),V(0,0,1),V(0,0,-1)],[.13,.13,.06,.06,.12,.1],.2))
    # el telar que lleva a cuestas: postes curvos, travesaños, hilos tensos y husos
    f_=M.bone('mar','torso',(0,.78,-.22),Rx(-.06-.1*w+.12*h)); P=lambda k,t:(k*(.62+.05*np.sin(t*3)+.2*max(0,t-.72)),-.32+1.35*t,.05*np.sin(t*3.1))
    for k in (-1,1):
        M.add(f_,'com',[Cap(P(k,i/8),P(k,(i+1)/8),.075*(1-.0*i) if i<6 else .06-.024*(i-6),.075 if i<5 else .06-.024*(i-5)) for i in range(8)],.01,.004,12); M.add(f_,'oro',[Tor(P(k,t),.082,.02,None,Rx(H)) for t in (.18,.4,.62)]); M.add(f_,'coh',[Tor(P(k,t),.08,.017,None,Rx(H)) for t in (.27,.3,.33,.49,.52)])
    M.add(f_,'com',[Cap((-.68,.62,0),(.68,.62,0),.045,.045),Cap((-.66,.5,.02),(.66,.5,.02),.026,.026)],0,.004,12); M.add(f_,'oro',[Ell((k*.68,.62,0),(.07,.07,.07)) for k in (-1,1)])
    te=.05*w; M.add(f_,'coh',[Cap((x,.5,.03),(x*.86,.12-te,.12),.0085,.0085) for x in np.linspace(-.52,.52,13) if abs(x)>.12],0); M.add(f_,'col',[Cap((k*.56,.44-.1*j,.04),(k*.2,.2-.07*j,.32),.0095,.0095) for k in (-1,1) for j in range(3)],0,e=.6)
    for k in (-1,1): c=M.bone(f'hu{k}',f_,(k*.7,.55,.04),Rz(k*.1+.12*s.sn(k)*(1+s.wk))@Rx(.15*s.wk*s.st)); M.add(c,'coh',Cap((0,0,0),(0,-.2,0),.009,.009)); M.add(c,'niv',Ell((0,-.3,0),(.055,.11,.055))); M.add(c,'com',Cap((0,-.18,0),(0,-.44,0),.016,.012))
    # brazos y piernas de roca con ribetes de madera y grietas de luz
    for n,k in (('L',-1),('R',1)):
        M.add('sh'+n,'cop',Con((k*.04,.03,0),[V(k,.25,0),V(-k,0,0),V(k*.3,1,0),V(0,-1,0),V(0,.2,1),V(0,.2,-1),V(k*.8,-.6,.5),V(k*.8,-.6,-.5)],[.27,.22,.23,.2,.26,.26,.3,.3],.42)); M.add('sh'+n,'com',[Cap((-k*.12,.255,.16),(k*.24,.17,.16),.024,.024),Cap((-k*.12,.255,-.16),(k*.24,.17,-.16),.024,.024),Cap((k*.24,.17,.16),(k*.24,.17,-.16),.024,.024)])
        M.add('up'+n,'cok',Cap((0,-.05,0),(0,-.32,0),.11,.1)); M.add('up'+n,'coh',[Tor((0,-.14-.05*j,0),.112,.014,None,Rx(H)) for j in range(3)])
        M.add('fo'+n,'cok',[Rock((0,-.2,0),(.21,.25,.21),None,13+k)],0,**v); M.add('fo'+n,'com',[Tor((0,-.05,0),.17,.028,None,Rx(H)),Tor((0,-.36,0),.18,.03,None,Rx(H))]); M.add('ha'+n,'cop',Rock((0,-.07,.02),(.19,.16,.18),None,15)); dedos(M,'ha'+n,'cop',k,1.25)
        M.add('th'+n,'cok',Rock((0,-.1,0),(.19,.21,.2),None,17+k)); M.add('sn'+n,'cok',Rock((0,-.12,0),(.18,.2,.18),None,19+k),0,**v); M.add('sn'+n,'com',Cap((-.12,-.0,.15),(.12,-.0,.15),.022,.022)); M.add('sn'+n,'cop',Rock((0,-.28,.06),(.22,.1,.26),None,21+k))
    q=h; q>.3 and [M.add('w','col',Cap((np.sin(a)*.55,.03,np.cos(a)*.55+.4),(np.sin(a)*(.55+.45*q),.02+.05*q,np.cos(a)*(.5+.45*q)+.4),.022,.004),0,e=.6) for a in np.linspace(-1.5,1.5,7)]
