# Tierras Tejidas (8.32): los 19 que iban con un dibujo pequeño y roto (TJS_SHEET). Mismo diseño y colores, esculpidos.
from comun import *
from modelos_03_bichos import arana,ojitos
from modelos_05_alados import polilla,vuelo
from modelos_16_mar import rana,meduso,tent
from modelos_23_lienya import mecha
from modelos_04_bestias import morro
H=np.pi/2; MAG=(240,90,220)
mat('tjm','2c0628 5a1050 901c7c c23a9e e468c0 f8a4dc ffe0f4','cloth'); mat('tjv','180830 341458 5a2484 8a3eb4 b468d8 daa0f0 f6defc','cloth'); mat('tjn','0a0614 170d28 281840 40285e 5e3e84 8a66b0','cloth'); mat('tjh','e86cc8 ffb4e4 ffe8f8','plain'); mat('tjd','3a1a10 6e3820 a4602e d0924a f0c47c fff0c0','wood')
mat('tjo','3c1c0c 74401a b0702a dca044 f6cc74 fff0b8 fffbe0','metal'); mat('tjc','5a3a44 94686a c49a8c e6c8ac f8e6cc fffaf0','cloth'); mat('tjp','6a3058 a45a84 d48cae f0bcd0 ffe4ec','cloth'); mat('tjb','ff50c0 ff9ce0 ffe4f6','glow'); mat('tje','ff50c0 ffb0e8 ffffff ffffff','glow'); mat('tjl','201838 40386a 746ca0 a8a4cc d8d8f0 ffffff ffffff','metal'); mat('tjk','14060f 240c1c','plain'); mat('tjr','6a1030 a82048 d84868 f48c98 ffd0cc','cloth')
def hilo(M,b,p,az,L,w,al,rz,s,ph=0,mt='tjh',n=13,on=.3):   # hebra suelta que ondea y acaba en rizo
    d=V(np.sin(az),0,np.cos(az)); q=V(*p); P=[q]
    for k in range(n): u=(k+1)/n; th=al+on*np.sin(u*6-s.t+ph)*(.3+u)+rz*max(0,u-.4)*5.; q=q+L/n*(1-.35*u)*(d*np.cos(th)+V(0,1,0)*np.sin(th)); P.append(q)
    M.add(b,mt,[Cap(P[k],P[k+1],w*(1-.55*k/n),w*(1-.55*(k+1)/n)) for k in range(n)],0)
def vueltas(M,b,mt,R,N,w,seed=0,c=(0,0,0),sq=.96):   # hebras enrolladas en una bola
    g=np.random.RandomState(seed)
    for j in range(N): r=R*(sq+.045*g.rand()); M.add(b,mt[j%len(mt)] if isinstance(mt,(list,tuple)) else mt,Tor(c,r,w*(.8+.5*g.rand()),None,Ry(g.uniform(0,np.pi))@Rx(g.uniform(0,np.pi))),0)
def ojoraja(M,b,p,w,h,s,R=I3,iris='tje',bl='tjp'):   # ojo de raja vertical con párpado de hebra
    c=M.bone(f'oj{len(M.P)}',b,p,R); a=1-.75*s.hurt-.1*s.br; M.add(c,'tjk',Ell((0,0,-.02),(w*1.16,h*1.22*a,.05))); M.add(c,bl,Ell((0,0,0),(w,h*a,.045))); M.add(c,iris,Ell((0,0,.022),(w*.5,h*.86*a,.04)),0,e=.42); M.add(c,'tjk',Ell((0,0,.05),(w*.13*(1+.5*s.hit),h*.74*a,.03)))
    M.add(c,'tjk',[Cap((u*w*1.35,.0,.0),(u*w*.5,k*h*1.12*a,.015),.012,.02) for u in (-1,1) for k in (-1,1)],0)
# ---------- pequeños ----------
@modelo('tj_ovillo',size=(66,62))
def f(M,s):   # ovillo con un ojo que rueda a saltos
    z=.42*s.hit-.14*s.wind-.12*s.hurt; jp=.24*max(0,np.sin(2*s.t))*s.wk+.2*max(0,s.hit-.5); sq=1+.05*s.br-.12*s.wind+.06*s.s2; M.bone('b','w',(0,.5*sq+jp,z),Rx(.5*s.hit-.3*s.wind-.2*s.hurt)@Rz(.08*s.st))
    M.add('b','tjm',Ell((0,0,0),(.47/np.sqrt(sq),.47*sq,.47/np.sqrt(sq))),0,.008,14); M.bone('r','b',(0,0,0),Rx(s.t if s.a in('walk',) else 0)); vueltas(M,'r',('tjm','tjv','tjm','tjh'),.475,22,.02,4)
    ojoraja(M,'b',(0,.02,.455),.17,.15,s); [hilo(M,'b',(k*.4,-.12,.1),k*1.4,.62,.03,-.3,.95*(1 if k>0 else .8),s,k) for k in (-1,1)]; hilo(M,'b',(.1,.44,-.05),2.4,.5,.028,1.0,-1.1,s,2); M.light('b',(0,.05,.6),.35,.3*(1+s.gl),MAG)
@modelo('tj_polilla',size=(98,74))
def f(M,s):
    mat('tpc','4a2c24 7c5240 b08a68 dcc09a f6e6c8 fffaf0','fur'); mat('tpa','8a5c58 c49a88 ecd0b4 fbeed8 fffdf4','cloth'); mat('tpv','6a2c78 a458ac d490d0 f4c8ec','cloth'); mat('tpo','c84cb0 f49cdc ffe4f6','plain'); polilla(M,s,'tpc','tpa','tpv','tpo','tpc',1.02)
    for k in (-1,1): [hilo(M,'b',(k*(.42+.22*i),-.42+.18*i,-.06),k*.5,.34,.018,-1.4,.5*k,s,i*1.3+k,'tpv',8,.2) for i in range(3)]
    M.add('b','tpa',[Ell((np.sin(a)*.15,.1+.02*np.cos(a*3),np.cos(a)*.14),(.075,.07,.075)) for a in np.arange(9)*TAU/9],.03,.02,13)
@modelo('tj_aguja',size=(66,86))
def f(M,s):   # aguja con ojal arriba, cinta oscura y hebra; al atacar se tumba y pincha
    w,h=s.wind,s.hit; M.tilt=.16; bo=.06*s.sn(0)+.12*abs(s.st); M.bone('b','w',(0,.86+bo-.02*w,-.3*w+.5*h-.14*s.hurt),Ry(.35*s.st*.4)@Rx(-.35*w-1.3*h+.12*s.wk-.3*s.hurt+.02)@Rz(.09*s.st+.2*s.hurt)); f_=1
    M.add('b','tjl',[Cap((0,-.8,0),(0,.15,0),.012,.075),Cap((0,.15,0),(0,.34,0),.075,.085)],.02,0,9); M.add('b','tjl',Tor((0,.5,0),.145,.05,None,None),0); M.add('b','tjo',[Tor((0,.3,0),.085,.024,None,Rx(H)),Tor((0,.2,0),.08,.018,None,Rx(H))]); M.add('b','tje',Ell((0,.5,.0),(.075,.1,.04)),0,e=.65); M.add('b','tjk',Ell((0,.5,.04),(.016,.07,.02)))
    for k in (-1,1):   # cinta: dos alas de tela que caen como capa
        c=M.bone(f'ci{k}','b',(k*.05,.3,-.05),Ry(k*(.35-.5*h))@Rz(k*(.12+.35*w+.1*s.sn(k)))@Rx(.22+.25*s.wk+.3*h)); M.add(c,'tjn',Poly([(0,.05),(k*.2,.03),(k*.3,-.16),(k*.27,-.42),(k*.16,-.34),(k*.11,-.62),(k*.02,-.4)],.022,rnd=.01,bend=-.5),0,.01,8); M.add(c,'tjm',[Cap((k*.2,.03,.02),(k*.3,-.16,-.02),.02,.02),Cap((k*.3,-.16,-.02),(k*.27,-.42,-.02),.02,.016),Cap((k*.27,-.42,-.02),(k*.16,-.34,.0),.016,.014),Cap((k*.16,-.34,0),(k*.11,-.62,0),.014,.008)],0)
    M.add('b','tjm',[Ell((k*.075,.33,.06),(.085,.055,.05),None,Rz(k*.5)) for k in (-1,1)]+[Ell((0,.31,.08),(.04,.045,.04))],.01); hilo(M,'b',(0,.52,.02),1.5,1.0,.026,.5,-1.25,s,0,'tjm',16,.5); hilo(M,'b',(0,.5,-.02),-1.9,.62,.022,.3,-1.3,s,2,'tjh',13,.4); M.light('b',(0,.5,.15),.3,.35*(1+s.gl),MAG)
def bip(M,s,hip=.5,w=.17,arm=.34,leg=.25,ta=.42,hd=.08,at='golpe',inc=.05,cj=0,hs=1.):   # cuerpecito de dos patas: brazos up/fo, piernas th/sn, cabeza hd
    q,h=s.wind,s.hit; ro=.0; tw=.0
    if at=='salto': y=[-.04,-.1,-.13,.16,.24,.02,-.02,0][s.i] if s.a=='atk' else 0; z=[0,-.06,-.1,.08,.3,.42,.3,.1][s.i] if s.a=='atk' else 0
    else: y=-.05*q-.03*h; z=.24*h-.08*q
    if at=='giro' and s.a=='atk': tw=[-.3,-.7,-.95,.2,1.6,3.6,5.2,6.1][s.i]
    M.bone('b','w',(0,hip+.045*abs(s.ct)*s.wk-.0+.015*s.br+y,z-.1*s.hurt),Ry(tw+(.45*q-.5*h)*(at=='golpe'))@Rx(inc-.18*q+.28*h-.22*s.hurt)@Rz(.05*s.st+cj*.09*s.st)); M.bone('hd','b',(0,ta+hd,.01),Rx(-.1*h+.1*q+.03*s.br)@Rz(-.06*s.st+.04*s.sn(.5))*hs)
    for n,k in (('L',-1),('R',1)):
        sw=.62*s.st*k; ph=max(0,-s.ct*k)*s.wk   # la pierna contraria al brazo; el pie sube cuando avanza
        M.bone('th'+n,'b',(k*w*.62,-.02,0),Rx(-(-sw)*.8*-1 if False else sw*.75-.2*h*(k<0)+.3*q*(k>0)*(at!='salto')-(.7*(s.a=='atk' and s.i in(3,4)) if at=='salto' else 0))@Rz(k*.04)); M.bone('sn'+n,'th'+n,(0,-leg,0),Rx(.75*ph+.15*q+(.9*(s.a=='atk' and s.i in(3,4)) if at=='salto' else 0)))
        if at=='golpe': a,b_=(-.4-.0*q+1.0*q-1.75*h,-.35-1.0*q+.25*h) if k>0 else (.25*q+.45*h,-.4)
        elif at=='salto': a,b_=-2.3*q-1.0*h,-.3
        elif at=='giro': a,b_=-.3,-.15
        else: a,b_=-1.4*h-.4*q,-.7*q-.1
        sp=.18+(1.2*max(q*.4,h) if at=='giro' else .25*q); M.bone('up'+n,'b',(k*w,ta-.06,0),Rx(-sw*.8+a)@Rz(k*(sp+.05*s.br))); M.bone('fo'+n,'up'+n,(0,-arm*.5,0),Rx(-.25-.25*s.wk+b_)); M.bone('ha'+n,'fo'+n,(0,-arm*.5,0))
def boton(M,b,p,r,mt,R=I3): c=M.bone(f'bt{len(M.P)}',b,p,R); M.add(c,mt,[Ell((0,0,0),(r,r,r*.45)),Tor((0,0,r*.25),r*.82,r*.2)],0); M.add(c,'tjk',[Ell((x*r*.28,y*r*.28,r*.45),(r*.15,r*.15,r*.14)) for x in(-1,1) for y in(-1,1)])
@modelo('tj_muneco',size=(60,76))
def f(M,s):   # muñeco de trapo: cabezón, un botón de cada color, bufanda roja y costuras
    bip(M,s,.44,.18,.34,.2,.3,.03,'salto',.03,1,1.0); mt='tjc'; M.add('b',mt,[Ell((0,.05,0),(.19,.17,.15)),Ell((0,.2,0),(.17,.15,.14))],.08,.008,12); M.add('b','tjd',[Cap((0,.26,.14),(0,.1,.158),.009,.009)]+[Cap((-.035,y,.152),(.035,y+.01,.152),.009,.009) for y in(.2,.13)],0); M.add('b','tjr',[Ell((0,-.0,0),(.2,.13,.16))],0,.006,9); M.add('b','tjd',Tor((0,.085,0),.19,.018,None,Rx(H)),0); M.add('b','tjv',Ell((-.11,.2,.1),(.05,.05,.03)),0)
    for n,k in (('L',-1),('R',1)):
        M.add('up'+n,mt,Cap((0,0,0),(0,-.16,0),.065,.06)); M.add('fo'+n,mt,[Cap((0,0,0),(0,-.13,0),.06,.065),Ell((0,-.18,.01),(.078,.078,.075))],.02); M.add('fo'+n,'tjd',Tor((0,-.1,0),.062,.011,None,Rx(H))); M.add('th'+n,mt,Cap((0,0,0),(0,-.18,0),.08,.075)); M.add('th'+n,'tjr',Cap((0,.02,0),(0,-.09,0),.1,.1)); M.add('sn'+n,mt,[Cap((0,0,0),(0,-.15,0),.075,.075),Ell((0,-.19,.04),(.085,.06,.12))],.02); M.add('sn'+n,'tjd',Tor((0,-.03,0),.073,.011,None,Rx(H)))
    M.add('hd',mt,[Ell((0,.24,0),(.3,.265,.25)),Ell((-.21,.44,-.01),(.075,.075,.05)),Ell((.21,.44,-.01),(.075,.075,.05))],.03,.008,13); boton(M,'hd',(-.12,.25,.225),.082,'tjm',Ry(-.42)); boton(M,'hd',(.12,.25,.225),.092,'tjv',Ry(.42))
    M.add('hd','tjd',[Cap((0,.5,.05),(0,.36,.215),.009,.009)]+[Cap((-.035,y,z),(.035,y,z),.009,.009) for y,z in((.46,.13),(.4,.19))]+[Cap((-.09+.03*i,.095-.01*np.sin(i),.225),(-.06+.03*i,.095-.01*np.sin(i+1),.227),.011,.011) for i in range(6)]+[Cap((-.075+.03*i,.075,.226),(-.075+.03*i,.12,.232),.008,.008) for i in range(6)],0)
    M.add('b','tjr',[Tor((0,.31,0),.15,.06,None,Rx(H)@I3)],0,.008,11); [M.add(M.bone(f'bu{k}','b',(k*.07,.3,-.12),Ry(np.pi+k*.35)@Rx(-.35-.5*s.wk-.9*s.hit-.12*s.sn(k))),'tjr',Poly([(-.075,.02),(.075,.02),(.1,-.32),(.02,-.27),(-.05,-.36),(-.09,-.28)],.024,rnd=.008,bend=-.6),0,.008,9) for k in(-1,1)]
@modelo('tj_arana',size=(98,66))
def f(M,s):
    mat('tar','1a0a2c 38185c 603494 8e5cc4 b890e0 e0c8f8 fff4ff','chitin'); mat('tap','160a26 301650 552c84 8450b0 b488d8','chitin'); arana(M,s,'tar',(.4,.36,.4),.26,.42,.44,1.12,.042,pata='tap',spots=('tjh',5,.14,.35))
    ab=lambda u,v:(.447*np.cos(u)*np.sin(v),.26+.4*np.cos(v),-.38+.447*np.sin(u)*np.sin(v)); M.add('b','tjh',[chain(lambda t,j=j:ab(j*TAU/8,.12+1.75*t),8,.012,.012) for j in range(8)]+[chain(lambda t,v=v:ab(t*TAU,v+.05*np.sin(t*TAU*4+.8)),24,.011,.011) for v in(.5,.95,1.4)],0); M.add('b','tjm',Ell((0,-.05,.42),(.09,.07,.09))); ojitos(M,'b',[(.09,.12,.53,.05),(.04,.03,.575,.032),(.17,.09,.47,.03)],'tjb'); hilo(M,'b',(0,.2,-.76),np.pi,.5,.022,-.6,-1.1,s,0,'tjh'); [M.add('b','tjl',Cap((k*.07,-.05,.5),(k*.06,-.26,.58+.08*s.hit),.03,.006)) for k in(-1,1)]
@modelo('tj_carrete',size=(76,66))
def f(M,s):   # carrete que rueda de verdad, con dos ojos en el hilo y la hebra detrás
    r=s.t if s.a=='walk' else [-.4,-.9,-1.1,0,2.2,4.4,5.6,6.1][s.i] if s.a=='atk' else 0; z=.5*s.hit-.2*s.wind-.1*s.hurt; M.bone('b','w',(0,.45+.05*abs(s.s2)+.12*(s.hit>.9),z),Rz(.05*s.st+.12*s.hurt)); M.bone('r','b',(0,0,0),Rx(r)); M.add('b','tjv',Cap((-.36,0,0),(.36,0,0),.3,.3) if False else Cone((-.38,0,0),(.38,0,0),.31,.31),0,.004,20)
    M.add('b',('tjm'),[Tor((x,0,0),.3+.018*np.cos(x*5),.03,None,Ry(H)) for x in np.linspace(-.34,.34,11)],0); M.add('b','tjh',[Tor((x,0,0),.32,.012,None,Ry(H)@Rx(.12)) for x in(-.2,.08,.26)],0)
    for k in(-1,1):
        M.add('r','tjd',Cone((k*.38,0,0),(k*.44,0,0),.4,.4),0,.004,14); M.add('r','tjo',[Tor((k*.445,0,0),.385,.05,None,Ry(H)),Ell((k*.47,0,0),(.07,.11,.11))],0); M.add('r','tjo',[Cap((k*.46,0,0),(k*.46,np.sin(a)*.36,np.cos(a)*.36),.03,.026) for a in np.arange(8)*TAU/8],0); M.add('r','tjk',[Ell((k*.446,np.sin(a)*.23,np.cos(a)*.23),(.012,.055,.055)) for a in(np.arange(8)+.5)*TAU/8],0)
        a=.09-.05*s.hurt; M.add('b','tjk',Ell((k*.14,.06,.31),(.095,a*1.1,.05),None,Rz(-k*.25))); M.add('b','tje',Ell((k*.14,.06,.325),(.072,a*.8,.05),None,Rz(-k*.25)),0,e=.8); M.add('b','tjk',Ell((k*.135,.06,.37),(.015,a*.6,.02)))
    hilo(M,'b',(.2,-.2,-.24),np.pi*.85,.9,.03,-.25,.75,s,0,'tjm',15,.35); hilo(M,'b',(-.22,.27,-.1),-2.2,.55,.026,.4,-1.2,s,2,'tjm'); M.light('b',(0,.05,.5),.35,.25*(1+s.gl),MAG)
@modelo('tj_oveja',size=(96,74),fitdir='left')
def f(M,s):   # carnero de lana negra: cuernos enroscados, cara y pezuñas rosadas
    mat('tla','0c0818 1c1230 34204e 54347a 7c54a8 a884d0','fur'); mat('tlc','4c2c48 7c5070 b48898 dcb8bc f8e2dc','skin'); mat('tcu','4c2038 84445c b87888 e0acb0 fbe0d4','horn'); M.id='tj_oveja'; cuad(M,s,.52,.35,.5)
    g=np.random.RandomState(3); M.add('b','tla',[Ell((0,.05,-.05),(.29,.27,.42))],0,.02,10)
    for j in range(46): u=g.uniform(-1,1); a=g.uniform(-.7,np.pi+.7); M.add('b','tla',Ell((np.cos(a)*.27*np.sqrt(1-.5*u*u),.06+np.sin(a)*.25*np.sqrt(1-.5*u*u),-.05+u*.41),(.095,.09,.095)),0,.012,16)
    for sd in(-1,1):
        ph=0 if sd>0 else np.pi; pata(M,s,'b','tlc',(sd*.17,-.12,.24),sd*.17,.3,ph,.055,-1,'tcu',pz=.07,largo=.09); pata(M,s,'b','tlc',(sd*.17,-.12,-.32),sd*.17,-.34,ph+np.pi,.06,1,'tcu',pz=.07,largo=.09); M.add('b','tla',[Ell((sd*.17,-.17,z),(.1,.11,.1)) for z in(.24,-.32)],0,.015,16)
    M.bone('hd','b',(0,.16,.44),Rx(.12-.3*s.wind+.35*s.hit)@Ry(.05*s.sn(0))*1.12); M.add('hd','tlc',[Ell((0,.02,.06),(.12,.13,.13)),Cap((0,.0,.12),(0,-.08,.25),.09,.065)],.05); M.add('hd','tla',[Ell((x,.15+.03*np.cos(x*9),-.01+z),(.075,.07,.07)) for x in(-.1,0,.1) for z in(0,.07)]+[Ell((0,.05,-.08),(.17,.17,.12))],.02,.012,16); ojos(M,'hd',[(.085,.05,.145,.03,.026)],'tje',.8); M.add('hd','tjk',[Ell((k*.028,-.075,.305),(.013,.01,.01)) for k in(-1,1)]); [M.add('hd','tlc',Ell((k*.19,.0,.0),(.07,.028,.04),None,Rz(-k*.4))) for k in(-1,1)]
    for k in(-1,1): M.add('hd','tcu',chain(lambda t:(k*(.11+.12*t+.05*np.sin(t*3)),.13+.16*np.sin(1.2+t*5.6)*(1-.35*t)-.06,-.02-.15*np.cos(1.2+t*5.6)*(1-.35*t)),13,.062,.014),0,.006,20)
    M.add('b','tla',Ell((0,.12,-.5),(.08,.09,.09)),0,.02,14); hilo(M,'b',(.2,-.1,-.3),1.9,.36,.018,-1.,.8,s,0,'tjv')
@modelo('tj_lince',size=(110,74),fitdir='left')
def f(M,s):   # lince de tapiz: crema, lomo tejido a rombos y orejas con pincel
    mat('tln','4c2c30 84585a b88c80 e0bca0 f6e0c4 fffaee','fur'); mat('tlt','3c1440 6c2c6c a04c94 cc7cb8 f0b4d8','cloth'); cuad(M,s,.5,.4,.6); rm=lambda p:((np.floor((p[:,2]*1.0+p[:,1])*9)+np.floor((p[:,2]*1.0-p[:,1])*9))%2)<1
    M.add('b','tln',[Ell((0,.02,-.3),(.2,.2,.27)),Ell((0,-.02,-.02),(.17,.16,.3)),Ell((0,.04,.26),(.21,.22,.24))],.12,.01,10); M.add('b','tlt',[Ell((0,.075,-.3),(.195,.18,.26)),Ell((0,.05,-.02),(.17,.13,.28)),Ell((0,.1,.22),(.2,.18,.2))],.1,.0,9,front=('tlp',rm)); cuatro(M,s,'tln',.155,.3,-.38,r=.07,alza=1.2,pz=.08,largo=.12,gar='tjl')
    M.add('b','tjo',[Cap((k*.19,.03+.04*np.sin(i),z),(k*.2,-.01+.04*np.sin(i),z+.03),.011,.011) for k in(-1,1) for i,z in enumerate(np.linspace(-.46,.36,10))],0)
    M.bone('hd','b',(0,.16,.5),Rx(.02-.25*s.wind+.2*s.hit)@Ry(.06*s.sn(0))*1.15); morro(M,'hd','tln',.09,(.1,.075),-.04,.1,.7*s.wind+s.hit,dien='colm',cr=(.18,.16,.155)); M.add('hd','tln',[Ell((k*.14,-.05,.04),(.07,.09,.06)) for k in(-1,1)],.02,.015,14); ojos(M,'hd',[(.078,.045,.14,.04,.032)],'tjb',.5)
    for k in(-1,1): M.add('hd','tln',Cone((k*.1,.1,-.01),(k*.15,.28,-.03),.07,.014)); M.add('hd','tlt',Cone((k*.103,.1,.02),(k*.145,.24,-.0),.045,.01)); M.add('hd','tjk',Cap((k*.15,.27,-.03),(k*.175,.36,-.06),.016,.004)); M.add('hd','tlt',[Cap((k*.05,.165,.1),(k*.045,.1,.15),.014,.008),Cap((k*.15,.0,.09),(k*.19,-.01,.04),.012,.008)])
    P=cola(M,'b','tln',(0,.1,-.5),lambda t:(.16*np.sin(t*3+s.t)*t,-.02+.34*t*t+.03,-.5*np.sin(t*1.6)),9,.06,.05); M.add('b','tlt',[Ell(P(t),(.062,.062,.05)) for t in(.35,.62)],0); M.add('b','tjc',Ell(P(1.),(.07,.075,.07)),0,.015,14)
mat('tlp','c878b8 e8a4d4 ffd8f0','cloth')
@modelo('tj_fantasma',size=(74,82))
def f(M,s):   # medusa de tinte: campana azul y tentáculos violetas que gotean
    mat('tfa','0c1250 182c84 2850b8 4078e0 78b0fc d0ecff','glass'); mat('tfb','240c5c 4c1c94 7c3cc8 a870ec d8b0ff','wet'); mat('tfc','2838b0 5480f0 a4ccff ffffff','wet'); q=meduso(M,s,'tfa'); M.add('b','tfa',[Ell((0,.1,0),(.4*q,.3/q,.38*q)),Ell((0,.01,0),(.42*q,.11,.4*q))],.06,0,9); M.add('b','tfb',[Ell((np.sin(a)*.38*q,-.06+.02*np.sin(a*3+s.t),np.cos(a)*.36*q),(.075,.05,.075)) for a in np.arange(12)*TAU/12],.03); tent(M,s,'tfb',9,.26,.6,.042); tent(M,s,'tfc',4,.12,.45,.05)
    [M.add('b','tje',Ell((k*.13,.03,.385*q),(.05,.062 if not s.hurt else .02,.03)),0,e=.8) for k in(-1,1)]; M.add('b','tfc',[Ell((x*q,.1+y/q,z*q),(.05,.035,.04)) for x,y,z in((-.17,.24,.12),(.1,.27,-.05),(.24,.16,.14))],0)
    for j in range(5): u=((s.u if s.a!='idle' else s.u*.5)+j*.2)%1; a=j*2.4; M.add('b','tfc',[Ell((np.sin(a)*.32,-.3-.5*u,np.cos(a)*.26),(.032*(1.2-u),.05*(1.2-u),.032*(1.2-u)))])
@modelo('tj_rana',size=(94,68))
def f(M,s):
    mat('tr1','080c48 141e7c 2438b4 3c5ce0 6c94fc d0e8ff','wet'); mat('tr2','3448b0 6c84e0 a8c0ff e4f0ff','wet'); mat('tr3','ff70c0 ffc0e4 ffffff'); mat('tr4','1424a0 3458f0 80b0ff f0f8ff','wet'); q=s.hit; s.hit=min(q,.5); rana(M,s,'tr1','tr2','tr3'); s.hit=q; q>.6 and M.add('b','tr4',[Ell((.03*np.sin(j*2.),.08+.05*np.sin(j*1.3),.42+.13*j*q),(r,r,r)) for j,r in enumerate((.07,.085,.1,.12,.07))]+[Ell((x,y,.98),(.045,.045,.045)) for x,y in((-.16,.16),(.17,.1),(.04,-.1))],.05); M.add('b','tjv',[Ell((x,y,z),(r,r*.6,r)) for x,y,z,r in((-.2,.27,-.2,.08),(.16,.3,-.26,.09),(.02,.25,-.42,.07),(.33,.12,-.18,.07),(-.36,.1,-.1,.06))],0,.006,9)
    M.add('w','tr4',[Ell((x,.018,z),(r,.03,r*.7)) for x,z,r in((.5,.2,.13),(-.52,.12,.12),(.1,-.55,.16),(.62,.32,.06),(-.66,.26,.05))],.04)
    for j in range(4): u=((s.u if s.a!='idle' else s.u*.5)+j*.25)%1; a=j*1.9+.6; M.add('w','tr4',Ell((np.sin(a)*(.45+.12*u),.05+1.0*u*(1-u),np.cos(a)*(.35+.1*u)),(.03,.04,.03)))
@modelo('tj_mantis',size=(96,92))
def f(M,s):   # mantis costurera: verde seda, guadañas que son agujas curvas y su hebra
    mat('mt1','141c10 2c3c20 4c6434 749050 a4bc78 d4e2ac f8fce0','chitin'); mat('mt2','4c4428 847a48 bcb478 e4e0b0 fffbe4','horn'); w,h=s.wind,s.hit; cuad(M,s,.74,.25,.4); b='b'
    for sd in(-1,1):
        ph=0 if sd>0 else np.pi; pata(M,s,b,'mt1',(sd*.12,-.06,-.02),sd*.4,.2,ph,.042,-1,None,None,pz=.05,largo=.09); pata(M,s,b,'mt1',(sd*.11,-.06,-.14),sd*.34,-.36,ph+np.pi,.042,1,None,None,pz=.05,largo=.09)
    M.add(b,'mt1',[Ell((0,0,-.1),(.15,.14,.18)),Cap((0,.02,-.02),(0,.4,.06),.1,.12)],.06); M.add(b,'mt1',Ell((0,-.0,-.42),(.15,.13,.33),None,Rx(.3)),0,0,9,seam=(.012,5,0)); M.add(b,'tjd',[Tor((0,.1,.02),.105,.022,None,Rx(H)),Tor((0,.16,.03),.1,.018,None,Rx(H))]); M.add(b,'tjm',[Cap((k*.05,.36-.06*i,.165),(-k*.05,.32-.06*i,.165),.008,.008) for k in(-1,1) for i in range(3)],0)
    M.bone('hd',b,(0,.56,.1),Rx(.2*h)@Ry(.12*s.sn(0))*1.12); M.add('hd','mt1',[Ell((0,.08,0),(.15,.11,.11)),Cap((0,.03,.04),(0,-.12,.09),.09,.035)],.05); ojos(M,'hd',[(.12,.1,.05,.068,.085)],'oja',.45); [M.add('hd','tjd',chain(lambda t:(k*(.05+.1*t+.13*t*t),.16+.3*t-.1*t*t,.03+.02*s.sn(k)*t),5,.02,.009)) for k in(-1,1)]; [M.add('hd','tjd',Ell((k*.18,.365,.05),(.022,.022,.022))) for k in(-1,1)]
    for k in(-1,1):
        q=1 if k>0 else .75; c=M.bone(f'br{k}',b,(k*.14,.4,.06),Ry(-k*(.1+.5*h*q))@Rx(-.5-1.5*w*q-.95*h)@Rz(k*(1.15-.1*w-.65*h))); M.add(c,'mt1',[Ell((0,0,0),(.07,.07,.07)),Cap((0,0,0),(0,-.32,0),.05,.05)],.02); M.add(c,'tjd',Ell((0,-.33,0),(.06,.06,.06)))
        d=M.bone(f'ho{k}',c,(0,-.33,0),Rx(-.55-.5*w-.25*h)@Rz(-k*(.5+.25*w))*1.3); M.add(d,'mt1',Cap((0,0,0),(0,-.14,0),.055,.045)); M.add(d,'tjl',Poly([(-k*.045,-.1),(k*.06,-.12),(k*.16,-.36),(k*.15,-.62),(k*.02,-.9),(k*.05,-.6),(-k*.02,-.34)],.028,rnd=.006,bev=.05)); M.add(d,'tjd',Cap((-k*.05,-.12,0),(k*.075,-.12,0),.028,.028))
    [M.add(b,'mt2',Ell((k*.09,.06,-.44),(.1,.022,.36),None,Rx(.32)@Rz(k*.5))) for k in(-1,1)]; hilo(M,b,(.02,-.1,-.7),np.pi*.9,.6,.02,-.3,-1.1,s,0,'tjm')
@modelo('tj_tijera',size=(78,84))
def f(M,s):   # tijera errante: anda sobre los ojales, se echa atrás y corta hacia delante
    w,h=s.wind,s.hit; ab=(.36+.12*s.sn(0)*(s.a!='atk')+.45*w-.36*h) if not s.hurt else .7; M.bone('b','w',(0,.42+.05*abs(s.st)-.02*w,.34*h-.18*w-.1*s.hurt),Rx(.1-.35*w+.85*h-.3*s.hurt+.08*s.wk)@Ry(.42+.12*s.st)@Rz(.13*s.st)); M.tilt=.18
    for k in(-1,1):
        c=M.bone(f'ho{k}','b',(0,0,k*.025),Rz(-k*ab*.62)); M.add(c,'tjl',Poly([(k*.015,-.04),(k*.085,.06),(k*.1,.4),(k*.05,.72),(-k*.02,.86),(-k*.035,.5),(-k*.045,.02)],.026,rnd=.006,bev=.06)); M.add(c,'tjl',Cap((0,0,0),(-k*.06,-.17,0),.045,.045)); M.add(c,'tjr',Tor((-k*.13,-.3,0),.125,.046),0,.004,12); M.add(c,'tjo',Tor((-k*.06,-.165,0),.05,.018,None,Rx(H)@Rz(0)))
        M.add(c,'tje',Ell((k*.03,.24,.035*k),(.0,.0,.0)) if False else Ell((k*.028,.16,.0),(.012,.012,.03)))
    M.add('b','rubi',Dia((0,0,.075),(.085,.085,.05))); M.add('b','tjo',Tor((0,0,.05),.085,.022)); M.add('b','rubi',Dia((0,0,-.075),(.07,.07,.04)))
    hilo(M,'b',(.1,-.38,-.03),2.0,.7,.024,-.2,-1.1,s,0,'tjm'); hilo(M,'b',(-.14,-.36,.0),-1.8,.5,.02,.1,1.0,s,2,'tjm')
@modelo('tj_maniqui',size=(62,96))
def f(M,s):   # maniquí sin rostro: tela con costuras, juntas de madera, cinta métrica y alfileres
    bip(M,s,.66,.18,.5,.32,.42,.12,'giro',.02,1,1.); mt='tjc'; M.add('b',mt,[Ell((0,.3,0),(.185,.16,.125)),Ell((0,.12,0),(.125,.16,.1)),Ell((0,-.02,0),(.155,.1,.115))],.08,.004,14); M.add('b','tjd',[Cap((0,.4,.09),(0,.0,.118),.007,.007)]+[Cap((k*.09,.38,.09),(k*.055,.06,.1),.006,.006) for k in(-1,1)],0); M.add('b','tjd',Cone((0,.42,0),(0,.52,0),.06,.055)); [(lambda c,L:(M.add(c,'tjv',Poly([(-.07,.02),(.07,.02),(.1,-L),(0,-L-.03),(-.1,-L)],.014,rnd=.006,bend=-.8),0,.005,10),M.add(c,'tjo',Cap((-.095,-L+.015,0),(.095,-L+.015,0),.009,.009),0)))(M.bone(f'fd{j}','b',(np.sin(j*TAU/7)*.13,.02,np.cos(j*TAU/7)*.1),Ry(j*TAU/7)@Rx(-.3-.12*s.wk-.25*(s.hit if s.a=='atk' else 0))),.2) for j in range(7)]; M.add('b','tjo',Tor((0,.03,0),.145,.014,None,Rx(H)))
    M.add('b','cin',[Tor((0,.43,0),.105,.03,None,Rx(H-.1))]); [M.add(M.bone(f'cm{k}','b',(k*.075,.42,.1),Ry(k*.1)@Rx(-.1-.25*s.wk-.6*s.hit)),'cin',Poly([(-.032,.02),(.032,.02),(.032,-L),(-.032,-L)],.012,rnd=.004,bend=0),0,0,9) for k,L in((-1,.36),(1,.27))]
    for n,k in(('L',-1),('R',1)):
        M.add('up'+n,'tjd',Ell((0,0,0),(.066,.066,.066))); M.add('up'+n,mt,Cap((0,-.05,0),(0,-.21,0),.056,.05)); M.add('fo'+n,'tjd',Ell((0,0,0),(.052,.052,.052))); M.add('fo'+n,mt,[Cap((0,-.04,0),(0,-.2,0),.05,.042),Ell((0,-.27,0),(.042,.07,.03))],.01); M.add('fo'+n,'tjl',[Cap((x,-.3,0),(x*1.4,-.47-.02*(x==0),.02),.012,.003) for x in(-.028,0,.028)])
        M.add('th'+n,'tjd',Ell((0,-.0,0),(.07,.07,.07))); M.add('th'+n,mt,Cap((0,-.05,0),(0,-.28,0),.078,.06)); M.add('sn'+n,'tjd',Ell((0,0,0),(.058,.058,.058))); M.add('sn'+n,mt,[Cap((0,-.04,0),(0,-.24,0),.058,.045),Ell((0,-.3,.04),(.055,.04,.1))],.02)
    M.add('hd',mt,[Ell((0,.13,0),(.17,.19,.165))],0,.004,14); M.add('hd',mt,[Cone((k*.1,.26,0),(k*.14,.38,0),.055,.022) for k in(-1,1)],.02); M.add('hd','tjd',[chain(lambda t:(0,.13+.192*np.cos(t*2.6-.3),.167*np.sin(t*2.6-.3)),8,.007,.007),chain(lambda t:((t-.5)*.33,.15,.166*np.cos((t-.5)*2.05)),8,.007,.007)],0)
    M.add('hd','tjk',[Ell((k*.07,.13,.148),(.02,.026,.012)) for k in(-1,1)]); M.add('hd','tjl',Cap((.09,.24,.08),(.17,.36,.13),.007,.005)); M.add('hd','rubi',Ell((.175,.365,.133),(.022,.022,.022)))
mat('cin','6a5410 b8942c ecd060 fff0a8 fffce0','cloth')
@modelo('tj_guardian',size=(112,94))
def f(M,s):   # guardián de bobina: armadura dorada, tabardo violeta y una bobina por puño
    w,h=s.wind,s.hit; bip(M,s,.5,.36,.44,.24,.5,.02,'golpe',.06,1,1.0); M.add('b','tjo',[Ell((0,.3,0),(.33,.26,.24)),Ell((0,.06,0),(.24,.15,.19))],.06,.004,12); M.add('b','tjv',Ell((0,.3,.05),(.24,.22,.21)),0,.006,9); M.add('b','tjo',[Tor((0,.32,.23),.1,.018),Cap((0,.44,.235),(0,.2,.25),.012,.012),Cap((-.1,.32,.24),(.1,.32,.24),.012,.012)],0); M.add('b','tje',Dia((0,.32,.262),(.045,.06,.03)),0,e=.6); M.add('b','tjo',Tor((0,.06,0),.225,.04,None,Rx(H)))
    for a,mt,L in((0,'tjr',.34),(np.pi,'tjv',.38),(1.3,'tjr',.24),(-1.3,'tjr',.24),(2.2,'tjr',.24),(-2.2,'tjr',.24)): c=M.bone(f'fa{a}','b',(np.sin(a)*.2,.03,np.cos(a)*.17),Ry(a)@Rx(-.14-.25*s.wk*(abs(a)>2)-.1*h)); M.add(c,mt,Poly([(-.11,.03),(.11,.03),(.125,-L),(0,-L-.05),(-.125,-L)],.022,rnd=.008,bend=-.6),0,.006,9); M.add(c,'tjo',Cap((-.12,-L+.02,0),(.12,-L+.02,0),.016,.016),0)
    for n,k in(('L',-1),('R',1)):
        M.add('up'+n,'tjo',[Ell((k*.02,.04,0),(.17,.14,.16)),Ell((k*.03,-.05,0),(.14,.1,.135))],.02,.004,12); M.add('up'+n,'tjo',Cone((k*.06,.12,0),(k*.13,.27,0),.05,.012)); M.add('up'+n,'tjd',Cap((0,-.05,0),(0,-.2,0),.08,.075))
        if k>0:
            M.bone('bo','fo'+n,(0,-.26,.04),Rx((s.t if s.a=='walk' else 0)*0)@Ry(0)); M.add('bo','tjm',[Tor((0,y,0),.15,.03,None,Rx(H)) for y in np.linspace(-.15,.15,7)]+[Cone((0,-.16,0),(0,.16,0),.15,.15)],0); M.add('bo','tjo',[Cone((0,y,0),(0,y+.05,0),.225,.225) for y in(-.24,.18)],0); M.add('bo','tjo',Cone((0,-.32,0),(0,-.23,0),.09,.12)); hilo(M,'bo',(.13,-.05,-.08),1.9,.5,.022,-.5,-1.1,s,0,'tjh')
        else: M.add('fo'+n,'tjo',[Cone((0,-.24,0),(0,.0,0),.12,.085)]); M.add('fo'+n,'tjd',Ell((0,-.3,.01),(.115,.11,.115))); M.add('fo'+n,'tjo',[Ell((x,-.33,.08),(.035,.05,.045)) for x in(-.07,0,.07)])
        M.add('th'+n,'tjd',Cap((0,0,0),(0,-.2,0),.1,.095)); M.add('sn'+n,'tjo',[Cone((0,-.17,0),(0,.02,0),.13,.1),Ell((0,-.2,.05),(.13,.08,.17))],.02); M.add('sn'+n,'tjo',Ell((0,.0,.08),(.075,.08,.06)))
    M.add('hd','tjo',[Ell((0,.16,0),(.2,.19,.18))],0,.004,12); M.add('hd','tjo',[Cone((k*.13,.28,0),(k*.17,.42,-.0),.06,.03) for k in(-1,1)],.02); M.add('hd','tjk',Ell((0,.15,.13),(.145,.075,.07))); [M.add('hd','tje',Ell((k*.07,.155,.185),(.035,.026,.02)),0,e=.7) for k in(-1,1)]; M.add('hd','tjd',Ell((0,.05,.13),(.09,.05,.07))); M.add('hd','tjo',[Cap((0,.35,.05),(0,.2,.185),.018,.014)]); hilo(M,'hd',(0,.34,-.05),np.pi,.5,.045,.9,-1.0,s,0,'tjm',10,.2); M.light('b',(0,.32,.4),.4,.25*(1+s.gl),MAG)
@modelo('tj_telar',size=(124,92))
def f(M,s):   # telar que camina sobre cuatro patas de madera; al atacar dispara la lanzadera
    w,h=s.wind,s.hit; M.bone('b','w',(0,.17+.03*abs(s.ct)*s.wk,.18*h-.16*w-.08*s.hurt),Rx(-.22*w+.24*h-.16*s.hurt)@Rz(.07*s.st)); D=.2
    for k in(-1,1):
        M.add('b','tjd',[Cap((k*.56,.0,z),(k*.56,.86,z*.75),.05,.045) for z in(D,-D)]+[Cap((k*.56,.62,D*.8),(k*.56,.62,-D*.8),.035,.035),Cap((k*.56,.12,D),(k*.56,.12,-D),.04,.04)],0,.005,14); M.add('b','tjo',[Ell((k*.56,.89,z*.75),(.06,.05,.06)) for z in(D,-D)]+[Tor((k*.56,.12,z),.055,.018,None,Rx(H)) for z in(D,-D)])
        for z,ph in((D,0),(-D,np.pi)):
            u=s.t+ph+(0 if k>0 else np.pi); c=M.bone(f'pt{k}{z}','w',(k*.58,.0+.1*max(0,np.sin(u))*s.wk,z*1.1-.13*np.cos(u)*s.wk+.1*h*(z>0)-.1*w),Rx(0)); M.add(c,'tjd',[Ell((0,.075,.03),(.095,.075,.13)),Cap((0,.08,0),(0,.2,0),.055,.05)],.03,.005,14); M.add(c,'tjo',Tor((0,.16,0),.06,.02,None,Rx(H)))
    for z in(D*.75,-D*.75): M.add('b','tjd',[Cap((-.68,.8,z),(.68,.8,z),.05,.05),Cap((-.64,.1,z*1.2),(.64,.1,z*1.2),.045,.045)],0,.005,14); M.add('b','tjo',[Ell((k*.69,.8,z),(.055,.065,.065)) for k in(-1,1)])
    on=lambda x,y:.03*np.sin(x*7+s.t)+.05*h*np.cos(x*2.6)
    M.add('b','tjv',Poly([(-.46,.8),(.46,.8),(.46,.12),(-.46,.12)],.02,(0,0,D*.75+.03),None,None,.0+.35*h-.2*w,0),0,.008,7); M.add('b','tjm',[Cap((x,.78,D*.75+.055),(x,.14,D*.75+.055),.01,.01) for x in np.linspace(-.42,.42,9)],0); M.add('b','tjp',[Cap((-.46,y,D*.75+.06),(.46,y,D*.75+.06),.012,.012) for y in(.73,.69,.22,.18)],0)
    M.add('b','tjo',[Tor((0,.46,D*.75+.06),.13,.016),Tor((0,.46,D*.75+.06),.07,.012),Cap((-.24,.46,D*.75+.06),(.24,.46,D*.75+.06),.012,.012),Cap((0,.27,D*.75+.06),(0,.65,D*.75+.06),.012,.012)]+[Cap((k*.2,.46,D*.75+.06),(0,.46+j*.17,D*.75+.06),.009,.009) for k in(-1,1) for j in(-1,1)],0); M.add('b','tje',Ell((0,.46,D*.75+.07),(.04,.055,.03)),0,e=.55); M.add('b','tjk',Ell((0,.46,D*.75+.098),(.01,.045,.01)))
    M.add('b','tjv',Box((0,.44,-D*.75),(.45,.32,.015),.01),0,.008,7); M.add('b','tjo',[Tor((0,.46,-D*.75-.02),.13,.016)],0)
    M.add('b','tjp',[Cap((x,.12,D+.02),(x+.02*np.sin(s.t+x*9),-.03,D+.05),.014,.007) for x in np.linspace(-.42,.42,10)]); q=h*.8; L=M.bone('lz','b',(.0+.34*np.sin(s.t+.5)*(s.a!='atk')+.36*w,.88-.3*q,D*.6+.6*q),Ry(H*0+H*h)); M.add(L,'tjd',[Ell((0,0,0),(.15,.045,.05))]); M.add(L,'tjm',Ell((0,.03,0),(.08,.035,.035))); M.add(L,'tjl',[Cone((k*.12,0,0),(k*.2,0,0),.022,.003) for k in(-1,1)])
    for k in(-1,1): hilo(M,'b',(k*.66,.78,0),k*1.5,.42,.022,-1.2,.9*k,s,k,'tjr',9,.2)
    M.light('b',(0,.46,.4),.4,.3*(1+s.gl),MAG)
# ---------- jefes ----------
@modelo('tj_nudo',size=(176,138))
def f(M,s):   # el Nudo Ciego: maraña enorme con un ojo de raja y lazos que giran a su alrededor
    w,h=s.wind,s.hit; M.tilt=.18; sq=1+.03*s.sn(0)+.05*s.s2-.08*w; jp=.16*max(0,np.sin(2*s.t))*s.wk+.12*h; M.bone('b','w',(0,.66*sq+jp,.34*h-.16*w-.1*s.hurt),Rx(.3*h-.22*w-.18*s.hurt)@Rz(.07*s.st)); q=1/np.sqrt(sq)
    mat('nua','1c0424 420c50 74187e aa30a8 dc5cd0 f8a4ec ffe0fa','cloth'); mat('nub','2a0838 5c1470 9c2ca4 d850cc f890e8 ffd4f8','plain'); mat('nuc','f078e0 ffbcf4 ffecfc','plain'); mat('nud','0e0216 260636 440e5c','cloth'); M.add('b','nud',Ell((0,0,0),(.585*q,.585*sq,.585*q)),0,.01,10); M.bone('r','b',(0,0,0),Ry(.3*s.sn(0)*0+(s.t/1 if s.a=='walk' and 0 else 0)))
    g=np.random.RandomState(11)
    for j in range(34):   # cuerdas gruesas por capas
        r=.585+.02*g.rand(); mt=('nua','nub','nua','nuc','nua')[j%5]; wd={'nua':.052,'nub':.034,'nuc':.017}[mt]*(.8+.4*g.rand()); c=V(*g.uniform(-.09,.09,3)); M.add('r',mt,Tor(tuple(c),float(np.sqrt(max(.1,r*r-float((c*c).sum())))),wd,None,Ry(g.uniform(0,np.pi))@Rx(g.uniform(0,np.pi))),0,.004,18)
    M.add('b','nud',Ell((0,.03,.6),(.34,.25,.11)),0); ojoraja(M,'b',(0,.03,.72),.25,.185,s,I3,'tje','nuc'); M.add('b','nub',[chain(lambda t,k=k:((t-.5)*.84,.03+k*(.255*np.sin(t*np.pi)),.7-.75*(t-.5)**2),12,.042,.042) for k in(-1,1)],0); M.light('b',(0,.05,.85),.62,.45*(1+s.gl),MAG)
    for j,(ti,rr,ph) in enumerate(((.32,.86,0),(-.42,.8,2.1))):   # lazos que lo rodean
        c=M.bone(f'la{j}','b',(0,-.04,0),Rz(ti+.08*s.sn(j))@Ry(s.t*(1 if j else -1)*(s.a!='atk')+(3*h if j else -3*h)+ph)*(1+.14*h-.08*w)); M.add(c,'nub',chain(lambda t:(np.sin(t*5.2)*rr,.05*np.sin(t*15+j),np.cos(t*5.2)*rr),26,0,0,rf=lambda t:.034*np.sin(np.pi*min(1,max(0,t*.96+.02)))**.4+.004),0)
    for j,(a,y,L,al,rz) in enumerate(((1.2,-.35,.62,-.6,1.1),(-1.2,-.35,.6,-.6,1.1),(.5,-.5,.5,-.7,1.1),(-.6,-.5,.52,-.7,1.1),(2.3,-.3,.6,-.6,1.1),(-2.3,-.3,.6,-.6,1.1),(.9,.5,.5,1.1,-1.1),(-.8,.52,.46,1.1,-1.1),(2.7,.5,.5,1.,-1.1))): hilo(M,'b',(np.sin(a)*.42,y,np.cos(a)*.42),a,L*(1+.35*h),.036,al+.5*h,rz*(1-.5*h),s,j*1.4,('nua','nub')[j%2],14,.25)
mat('tpl','cc98a4 f0ccc8 fff0e4','cloth')
@modelo('tj_reina',size=(214,162))
def f(M,s):   # la Reina Polilla: astas doradas, cuello de pelo, alas crema con lunas violetas y cola de seda rota
    w,h=s.wind,s.hit; M.tilt=.16; mat('rea','4c2430 8c5454 c89080 ecc4a4 fce8cc fffaf0','cloth'); mat('reb','3c0c50 6c2088 a03cb4 d06cd4 f4acee','cloth'); mat('rec','6c4434 a87c58 e0b88c f8e2bc fff8e4 ffffff','fur'); mat('red','10061c 28103c 48206a 703a98 a064c8','cloth'); mat('ref','2c1020 5c2844 8c4868 c07c94 ecb4b8','chitin')
    fl=.42*np.sin(s.t*(1 if s.a!='idle' else 1))*(1 if s.a=='walk' else .3)+.45*w-.6*h-.3*s.hurt; M.bone('b','w',(0,1.0-.06*np.sin(s.t)*(1+s.wk)+.12*w-.16*h,.4*h-.16*w-.12*s.hurt),Rx(-.2*w+.36*h-.2*s.hurt+.1*s.wk)@Rz(.04*s.sn(.5)))
    M.add('b','ref',[Ell((0,.12,0),(.15,.17,.13)),Ell((0,-.12,0),(.115,.16,.105))],.06,.004,14); M.add('b','reb',[Tor((0,-.06-.075*i,0),.118-.006*i,.024,None,Rx(H)) for i in range(3)],0); M.add('b','rec',[Ell((np.sin(a)*.14,.23+.03*np.cos(a),np.cos(a)*.12),(.1,.095,.1)) for a in np.arange(10)*TAU/10]+[Ell((0,.12,.11),(.09,.12,.07)),Ell((0,.02,.11),(.055,.09,.05))],.04,.02,13); M.add('b','tjm',Dia((0,.14,.2),(.045,.075,.03))); M.add('b','tjo',Tor((0,.14,.185),.06,.013,None,None),0)
    # falda de seda rota que cae en puntas
    for j in range(13):
        a=(j+.5)*TAU/13; L=(.78 if abs(a-np.pi)<1.2 else .62)*(1+.2*np.sin(j*2.7)); c=M.bone(f'fa{j}','b',(np.sin(a)*.085,-.2,np.cos(a)*.075),Ry(a)@Rx(-.2-.07*s.sn(j)-.2*s.wk*max(0,-np.cos(a))-.25*w-.1*h)); M.add(c,('red','reb','red')[j%3],Poly([(-.065,.04),(.065,.04),(.095,-L*.55),(.04,-L*.5),(.012,-L),(-.035,-L*.6),(-.09,-L*.74)],.018,rnd=.006,bend=-.8),0,.006,10)
    M.bone('hd','b',(0,.38,.04),Rx(-.1*w+.18*h)@Rz(.04*s.sn(.9))*1.1); M.add('hd','rec',Ell((0,.1,0),(.125,.13,.115)),0,.012,14); M.add('hd','ref',Ell((0,.075,.07),(.085,.095,.06)))
    for k in(-1,1):
        M.add('hd','tjk',Ell((k*.055,.095,.112),(.042,.05,.03),None,Rz(-k*.35))); M.add('hd','tje',Ell((k*.057,.1,.128),(.027,.034 if not s.hurt else .012,.02),None,Rz(-k*.35)),0,e=.6)
        A=lambda t,k=k:(k*(.05+.2*np.sin(t*1.9)),.2+.36*t,-.01+.03*np.sin(t*4)); M.add('hd','tjo',chain(A,8,.026,.01),0); [M.add('hd','tjo',Cap(A(t),tuple(V(*A(t))+V(k*x,y,.01)),.017,.004),0) for t,x,y in((.3,.13,.07),(.5,.13,.12),(.72,.1,.14),(.42,-.06,.12),(.8,-.07,.12))]
        # brazos finos que recogen la seda
        n=str(k); M.bone('ar'+n,'b',(k*.13,.18,.06),Rx(-.75-.9*w-.7*h)@Rz(k*(.5+.7*w-.3*h))); M.bone('fo'+n,'ar'+n,(0,-.2,0),Rx(-.9+.7*h)@Rz(-k*.5)); M.add('ar'+n,'ref',Cap((0,0,0),(0,-.2,0),.036,.028)); M.add('fo'+n,'ref',[Cap((0,0,0),(0,-.18,0),.028,.02)]+[Cap((0,-.18,0),(x,-.27,.02),.012,.004) for x in(-.035,0,.035)],.01); M.add('fo'+n,'tjo',Tor((0,-.15,0),.03,.012,None,Rx(H)))
        # alas: la de arriba con dos lunas, la de abajo con flecos
        c=M.bone('al'+n,'b',(k*.1,.14,-.07),Ry(k*(.18+fl))@Rz(k*.02)); X=lambda *p:[(k*x,y) for x,y in p]
        M.add(c,'rea',Poly(X((0,.03),(.16,.3),(.48,.52),(.86,.62),(1.08,.56),(1.02,.36),(.94,.3),(.96,.16),(.82,.1),(.78,-.02),(.5,-.08),(0,-.06)),.02,rnd=.012)); M.add(c,'reb',Poly(X((.1,.06),(.24,.27),(.5,.43),(.8,.5),(.92,.46),(.86,.32),(.7,.14),(.46,.02)),.03,(0,0,.0),rnd=.006),0,.006,9)
        M.add(c,'rea',[Cap((0,0,.03),(k*a,b_,.036),.014,.007) for a,b_ in((.9,.52),(.86,.3),(.68,.08))],0); M.add(c,'ref',[Cap((0,.03,0),(k*.2,.33,0),.032,.028),Cap((k*.2,.33,0),(k*.52,.53,0),.028,.022),Cap((k*.52,.53,0),(k*1.04,.6,0),.022,.012)],.01)
        for x,y,r in((.62,.33,.13),(.35,.2,.085)): M.add(c,'tpl',Ell((k*x,y,0),(r,r,.052))); M.add(c,'red',Ell((k*x,y,0),(r*.74,r*.74,.062))); M.add(c,'tje',Ell((k*(x+.012),y+.01,0),(r*.4,r*.4,.07)),0,e=.45); M.add(c,'tjk',Ell((k*x,y,0),(r*.12,r*.32,.078)))
        d=M.bone('ab'+n,'b',(k*.09,.04,-.09),Ry(k*(.25+fl*.8))); M.add(d,'rea',Poly(X((0,.02),(.4,.02),(.66,-.1),(.72,-.3),(.6,-.34),(.6,-.5),(.44,-.46),(.36,-.64),(.24,-.46),(.08,-.36)),.018,rnd=.01)); M.add(d,'reb',Poly(X((.08,-.02),(.38,-.04),(.56,-.14),(.58,-.28),(.42,-.38),(.24,-.36),(.1,-.24)),.028,rnd=.006),0,.006,9); M.add(d,'tpl',Ell((k*.4,-.19,0),(.095,.095,.045))); M.add(d,'red',Ell((k*.4,-.19,0),(.065,.065,.055))); M.add(d,'tje',Ell((k*.4,-.185,0),(.028,.028,.062)),0,e=.45)
        for i,(x,y,L) in enumerate(((.7,-.3,.24),(.59,-.49,.27),(.36,-.62,.28),(.97,.17,.2),(.79,-.0,.2))): e_=d if i<3 else c; sw=.05*s.sn(i*1.3); M.add(e_,'reb',Cap((k*x,y,0),(k*x+sw,y-L*.7,-.02),.01,.009)); M.add(e_,'tjo',Ell((k*x+sw,y-L*.75,-.02),(.022,.034,.022))); M.add(e_,'tpl',[Cap((k*x+sw,y-L*.8,-.02),(k*x+sw*1.4+u*.022,y-L*1.12,-.02),.012,.005) for u in(-1,1)])
    M.light('b',(0,.14,.35),.4,.3*(1+s.gl),MAG)
@modelo('tj_rueca',size=(166,168))
def f(M,s):   # la Rueca Desbocada: rueda que no para de girar sobre un banco que galopa, cesto de lana y huso
    w,h=s.wind,s.hit; M.tilt=.17; r=s.t if s.a in('walk','idle') else [-.3,-.8,-1.2,-.6,1.2,3.2,4.8,5.8][s.i] if s.a=='atk' else .3; r=r*(1 if s.a!='idle' else .25)*1.0   # 8 radios: en reposo avanza un hueco y enlaza
    M.bone('b','w',(0,.34+.05*abs(s.ct)*s.wk+.06*w*(s.i>1),.34*h-.2*w-.1*s.hurt),Rx(-.3*w+.3*h-.16*s.hurt)@Rz(.07*s.st)); mat('rul','30081c 641c48 a03c7c d874b4 f8b4dc ffe4f6','cloth')
    M.add('b','tjd',[Box((0,.1,0),(.52,.05,.17),.02)],0,.006,12); M.add('b','tjo',[Cap((-.52,.1,z),(.52,.1,z),.022,.022) for z in(-.17,.17)]+[Ell((k*.52,.1,z),(.04,.045,.04)) for k in(-1,1) for z in(-.17,.17)],0)
    for k in(-1,1):
        for z,ph in((.16,0),(-.16,np.pi)):
            u=s.t+ph+(0 if k>0 else np.pi); lf=.13*max(0,np.sin(u))*s.wk+.18*w*(z>0); F_=V(k*.5,.05+lf,z*1.5-.17*np.cos(u)*s.wk+.24*h*(z>0)); a=V(k*.36,.06,z); b_=loc(M,'b',F_); m_=(a+b_)/2+V(k*.07,.03,0); M.add('b','tjd',[Cap(a,m_,.055,.05),Cap(m_,b_,.05,.06)],.02,.005,14); M.add('b','tjo',Tor(tuple(m_),.055,.018,None,look(b_-a)@I3)); M.add('b','tjd',Ell(tuple(b_),(.08,.055,.095)),.0,.005,14)
    X0=-.1; Y0=.7; R_=.53
    for z in(-.11,.11): M.add('b','tjd',[Cap((X0-.2,.12,z),(X0,Y0,z),.035,.035),Cap((X0+.2,.12,z),(X0,Y0,z),.035,.035)],0,.004,14)
    c=M.bone('ru','b',(X0,Y0,0),Rz(-r)); M.add(c,'tjd',Tor((0,0,0),R_,.05),0,.005,12); M.add(c,'tjo',[Tor((0,0,.04),R_,.018),Tor((0,0,-.04),R_,.018),Tor((0,0,.0),.115,.03),Tor((0,0,0),R_*.62,.014)],0); M.add(c,'tjd',[Cap((np.sin(a)*.08,np.cos(a)*.08,0),(np.sin(a)*R_,np.cos(a)*R_,0),.03,.022) for a in np.arange(8)*TAU/8],0); M.add(c,'tjo',[Ell((np.sin(a)*R_*.62,np.cos(a)*R_*.62,0),(.036,.036,.045)) for a in np.arange(8)*TAU/8],0); M.add('b','tjo',Cap((X0,Y0,-.16),(X0,Y0,.15),.055,.055))
    M.add('b','rul',[Tor((X0,Y0,0),R_+.052,.016)],0)
    ojoraja(M,'b',(X0,Y0,.17),.13,.115,s,I3,'tje','rul'); M.light('b',(X0,Y0,.35),.6,.45*(1+s.gl),MAG)
    # huso con lana a un lado y cesto al otro
    M.add('b','tjd',[Cap((.45,.12,0),(.47,.5,0),.032,.028)],0,.004,14); d=M.bone('hu','b',(.5,.52,0),Rx(r*2 if s.a!='idle' else 0)); M.add(d,'tjl',Cone((-.02,0,0),(.32,0,0),.03,.004)); M.add(d,'rul',Ell((.08,0,0),(.09,.075,.075)),0,.01,14); M.add(d,'tjo',[Tor((-.02,0,0),.085,.02,None,Ry(H)),Tor((.18,0,0),.055,.014,None,Ry(H))]); M.add('b','rul',[Cap((X0+.1,Y0+R_+.03,0),(.52,.59,0),.012,.012),Cap((X0+.1,Y0-R_-.03,0),(.52,.45,0),.012,.012)],0)
    M.add('b','tjc',Cone((-.44,.14,.06),(-.44,.3,.06),.12,.15),0,.01,16); M.add('b','rul',[Ell((-.44+x,.33+y,.06+z),(.075,.07,.075)) for x,y,z in((-.06,0,.04),(.06,.0,.05),(0,.05,-.02),(0,.02,.08))],.02,.012,14)
    for j,(p,a,L,al,rz) in enumerate((((-.5,.32,.1),-1.4,.7,.2,-1.1),((.7,.52,0),1.4,.6,.3,-1.2),((X0,Y0+R_,-.03),2.6,.6,.6,-1.2),((X0-.4,Y0+.35,-.03),-2.2,.6,.5,-1.2))): hilo(M,'b',p,a,L*(1+.3*h),.024,al,rz,s,j*1.6,'rul',14,.35)
@modelo('tj_hilandera',size=(196,178))
def f(M,s):   # la Hilandera Muda: melena clara, moño en dos ruedas de hilo, vestido largo violeta, mangas y agujas con hebra
    w,h=min(1.05,s.wind),s.hit; M.tilt=.13; mat('hia','0c0616 1c0f2e 341d50 543278 7c52a4 b088d4','cloth'); mat('hib','2a1038 521c64 843490 b85cbc e498e0 ffd4fa','cloth'); mat('hip','7c5880 b48cac e0bccc f8e4e8 ffffff','skin'); mat('hih','6c5080 a088b0 d0bcd8 f0e4f0 ffffff ffffff','plain'); mat('hii','44285c 74508c a884b8 d8bcdc','plain'); fl=.03*s.sn(0)+.05*w
    M.bone('b','w',(0,.86+fl,.2*h-.12*w-.1*s.hurt),Rx(.03+.09*s.wk+.16*h-.13*w-.16*s.hurt)@Rz(.03*s.sn(.4))); M.bone('to','b',(0,.06,0),Rx(.02*s.br)@Ry(.05*s.st+.3*w-.35*h)); M.bone('hd','to',(0,.5,.02),Rx(.06-.1*w+.12*h+.1*s.hurt)@Rz(.04*s.sn(.6))*1.22)
    # cuerpo cubierto entero por el vestido
    M.add('to','hia',[Ell((0,.05,0),(.125,.15,.105)),Ell((0,.24,-.005),(.165,.14,.118)),Cap((-.13,.34,-.01),(.13,.34,-.01),.06,.06)],.07,.005,12); M.add('to','hia',Cap((0,.36,0),(0,.47,.01),.068,.055)); M.add('to','hib',[Tor((0,.46,.01),.06,.018,None,Rx(H)),Tor((0,.0,0),.132,.024,None,Rx(H))],0); M.add('to','hib',[Cap((0,.42,.1),(0,.05,.112),.013,.013)]+[Cap((k*.1,.38,.085),(0,.2,.125),.013,.011) for k in(-1,1)],0); M.add('to','tje',Dia((0,.3,.13),(.028,.042,.02)),0,e=.5); M.add('b','tjo',Dia((0,.03,.14),(.05,.07,.03)))
    sw=lambda a,j:.05*s.sn(j*.9)+.16*s.wk*max(0,-np.cos(a))+.05*s.st*np.sin(a)+.13*h*max(0,-np.cos(a))+.06*w
    M.add('b','hia',[Cone((0,-.8,0),(0,.04,0),.33,.12,None,.02,7,s.t*0)],0,.006,8)
    for mt,N,r0,L,ab,W in(('hia',11,.1,.86,.3,.125),('hib',11,.09,.8,.27,.075)):
        for j in range(N):
            a=(j+.5*(mt=='hib'))*TAU/N; q=1+.05*np.sin(j*2.3); c=M.bone(f'v{mt}{j}','b',(np.sin(a)*r0,.03,np.cos(a)*r0*.9),Ry(a)@Rx(-ab-sw(a,j)*.6)); M.add(c,mt,Poly([(-.045,.02),(.045,.02),(W,-L*.6),(W*1.25,-L*.93*q),(.0,-L*1.0*q),(-W*1.25,-L*.93*q),(-W,-L*.6)],.02,rnd=.008,bend=-.9,by=.07),0,.006,8)
            if mt=='hia': M.add(c,'hib',[Cap((u*W*1.2,-L*.92*q,.07*(L*.92)**2-.9*(W*1.2)**2+.02),(0,-L*.985*q,.07*L*L+.02),.014,.014) for u in(-1,1)],0)
    # brazos: mangas anchas en campana y dedos largos con aguja
    for k in(-1,1):
        n='L' if k<0 else 'R'; up=(1.15*w if k>0 else .55*w); M.bone('ar'+n,'to',(k*.17,.34,0),Rx(-.3-.5*w-1.05*h)@Rz(k*(.62+.05*s.sn(k)+up-.35*h))); M.bone('fo'+n,'ar'+n,(0,-.235,0),Rx(-.75-.35*w+.5*h)@Rz(-k*(.1-.4*w))); M.bone('ma'+n,'fo'+n,(0,-.235,0),Rx(.15-.3*h))
        M.add('ar'+n,'hia',[Ell((0,.01,0),(.078,.08,.076)),Cap((0,0,0),(0,-.23,0),.062,.056)],.02,.005,12); M.add('fo'+n,'hia',Cone((0,-.27,0),(0,.03,0),.13,.055,None,.012,5,s.t),0,.006,9); M.add('fo'+n,'hib',Tor((0,-.265,0),.13,.016,None,Rx(H)),0)
        for j in range(5): a=np.pi+(j-2)*.55; M.add('fo'+n,'hia' if j%2 else 'hib',Poly([(-.05,.03),(.05,.03),(.055,-.14),(.0,-.26-.07*(j%2)),(-.05,-.16)],.014,(np.sin(a)*.105,-.25,np.cos(a)*.105),Ry(a)@Rx(-.3-.1*s.sn(j)),rnd=.004),0)
        M.add('ma'+n,'hip',[Ell((0,-.04,0),(.034,.05,.024))]+[Cap((u*.022,-.075,0),(u*.042,-.165-.015*(abs(u)<.5),.03+.03*w),.0115,.005) for u in(-1,-.33,.33,1)]+[Cap((-k*.028,-.03,.01),(-k*.06,-.09,.04),.011,.006)],.005)
        d=M.bone('ag'+n,'ma'+n,(0,-.1,.045),Rx(-1.0+.5*h)@Rz(k*.2)); M.add(d,'tjl',[Cap((0,.16,0),(0,-.4,0),.0145,.003),Tor((0,.195,0),.03,.01)],0); hilo(M,d,(0,.2,0),k*1.8,.85+.25*h,.017,.9-.8*h,-1.15,s,k*1.4,'tjm',18,.45)
    # cara pálida y muda: ojos cerrados de luz y puntada en la boca
    M.add('hd','hip',[Ell((0,.17,0),(.152,.165,.148)),Ell((0,.075,.04),(.094,.085,.092))],.06)
    for k in(-1,1): M.add('hd','hii',Cap((k*.03,.187,.143),(k*.102,.197,.118),.007,.005),0); M.add('hd','tjk',Ell((k*.064,.135,.13),(.038,.026,.02),None,Rz(k*.14)),0); M.add('hd','tje',Ell((k*.064,.133,.139),(.029,.019 if not s.hurt else .007,.017),None,Rz(k*.14)),0,e=.5)
    M.add('hd','hib',[Cap((-.03,.043,.135),(.03,.043,.135),.006,.006)]+[Cap((x,.03,.135),(x,.057,.137),.0045,.0045) for x in(-.02,0,.02)],0); M.add('hd','tje',Dia((0,.255,.142),(.018,.03,.012)),0,e=.5)
    # melena lisa y larga, flequillo partido
    v=.3*s.wk+.25*h; M.add('hd','hii',[Ell((0,.2,-.04),(.185,.18,.165)),Ell((0,.0,-.11),(.19,.26,.09))],.08,.012,14); M.add('hd','hih',Ell((0,.235,-.025),(.176,.14,.162)),0,.006,16)
    for j,(az,L,ww) in enumerate(((np.pi,1.1,.075),(2.65,1.08,.07),(-2.65,1.08,.07),(2.2,1.0,.064),(-2.2,1.0,.064),(1.85,.86,.055),(-1.85,.86,.055))): M.add('hd','hih' if j%3 else 'hii',mecha(s,az,(np.sin(az)*.14,.2,np.cos(az)*.13-.02),L,-.55,-1.45,(.5 if j%2 else -.5),ww,j*1.2,on=.16,vu=v*.7),0)
    for k in(-1,1):
        for x0,x1,y1,wd,b_ in((.01,.12,.17,.042,.004),(.03,.165,.06,.042,-.02),(.05,.18,-.12,.04,-.045),(.06,.19,-.3,.036,-.06)): M.add('hd','hih',chain(lambda t:(k*(x0+(x1-x0)*min(1,t*1.5)**.8),.36-(.36-y1)*t**1.35,.075+.095*np.sin(.35+t*1.9)+b_+.012*s.sn(k)*t),9,0,0,rf=lambda t:wd*(.55+.8*t)*(1-t**3)+.005),0)
        # rodetes: dos ruedas de hilo a los lados de la cabeza
        c=M.bone(f'ro{k}','hd',(k*.215,.3,-.05),Ry(k*.55)@Rz(k*.2)); M.add(c,'hib',[Tor((0,0,0),.105,.034),Tor((0,0,.012),.055,.026)],0,.006,14); M.add(c,'hia',Ell((0,0,-.01),(.1,.1,.03))); M.add(c,'tjo',[Ell((0,0,.03),(.026,.026,.02))]); M.add(c,'hib',Cone((k*.03,.09,0),(k*.06,.23,-.02),.034,.006)); M.add(c,'tjl',Cap((-k*.15,-.12,.035),(k*.15,.13,.035),.01,.004)); hilo(M,c,(k*.09,-.06,0),k*1.4,.5,.018,-.8,1.1,s,k+2,'tjm',12,.3)
    # hebras que arrastra por el suelo
    for j in range(8): a=j*TAU/8+.4; hilo(M,'w',(np.sin(a)*.32,.04,np.cos(a)*.28),a,.42+.1*np.sin(j*2.1),.018,.05,1.5,s,j*1.3,'tjm' if j%2 else 'hib',14,.2)
    M.light('hd',(0,.13,.25),.22,.15,(255,190,240)); [M.light('ma'+n,(0,-.1,.1),.35,.5*max(w,h),MAG) for n in 'LR']
