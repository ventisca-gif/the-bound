# 8.33 · Pug Bruno: mascota en estilo Esculpido. Se hornea con tools/art/mascotas/hornear_pugs.py.
from modelos_04_bestias import *
@modelo('pug',fitdir='left',size=(64,58))
def f(M,s):
    mat('pug','5a4430 8a6a4a b8966c d8b98e ebd3ae f6e6c8 fffaf0','skin'); mat('pmas','0c0a0e 18141a 28222a 3c343c 544a52 6e626a','fur'); mat('plen','8a2a3c c04a5c e8788a ffb0b8','wet'); mat('parr','6a4c34 8a6848 a8845e','plain'); mat('pcol','5a0c14 9a1822 d02a34 f05a58 ffa098','skin'); mat('piris','160a06 26120a 3c1e10 5e341c')
    cuad(M,s,.4,.2,.28,.03)
    M.add('b','pug',[Ell((0,.0,-.22),(.25,.25,.27)),Ell((0,.02,.1),(.29,.29,.27)),Ell((0,-.03,.24),(.2,.22,.16))],.1,.006,15)
    cuatro(M,s,'pug',.17,.2,-.32,(-.05,-.04),.072,.095,None,None,pz=.075,largo=.09,paso=.11)
    # cola enroscada sobre el lomo
    w=.12*s.sn(0)*(1+s.wk); M.add('b','pug',chain(lambda t:(.03+.13*np.sin(t*5.6)*(1-.25*t)+w*t,.2+.13-.13*np.cos(t*5.6)*(1-.3*t),-.4-.05*t+.05*np.sin(t*3)),12,.062,.045),.02,.012,16)
    hw=s.wind; hh=s.hit; ea=1. if s.a=='eat' else 0.; M.bone('hd','b',(0,.36-.3*ea,.34+.1*ea),Rx(.03-.25*hw+.22*hh+.03*s.br+ea*(.55+.1*np.sin(s.i*np.pi/2)))@Rz(.05*s.sn(0))*1.12)
    M.add('hd','pug',[Ell((0,.03,.0),(.3,.27,.26)),Ell((0,-.1,-.02),(.27,.2,.22))],.08,.014,16)
    # máscara negra, hocico chato y carrillos
    M.add('hd','pmas',[Ell((0,-.07,.2),(.165,.13,.1)),Ell((-.1,-.13,.19),(.105,.105,.09)),Ell((.1,-.13,.19),(.105,.105,.09))],.05,.01,14)
    [M.add('hd','pmas',Ell((k*.15,.05,.19),(.095,.09,.055),None,Rz(-k*.5)),.04) for k in (-1,1)]
    M.add('hd','tinta',Ell((0,-.0,.3),(.06,.042,.035))); M.add('hd','blanco',Ell((-.02,.018,.33),(.014,.009,.008)))
    # ojos grandes y redondos
    for k in (-1,1): M.add('hd','piris',Ell((k*.15,.05,.225),(.066,.07,.04))); M.add('hd','tinta',Ell((k*.15,.047,.242),(.044,.048,.028))); M.add('hd','blanco',Ell((k*.15-.022,.078,.264),(.02,.02,.012)))
    # arrugas de la frente
    for y,a,r in ((.16,.13,.017),(.21,.1,.014)): M.add('hd','parr',chain(lambda t:(a*(2*t-1),y+.025*np.sin(t*np.pi)-.03*np.exp(-((t-.5)/.16)**2),.225-.35*(y-.1)*1.0),7,r,r),0)
    # orejas negras caídas
    for k in (-1,1):
        fl=.12*s.sn(1)*s.wk+.25*hh; e=M.bone(f'or{k}','hd',(k*.215,.2,.05),Ry(k*.35)@Rz(k*(.05+fl))); M.add(e,'pmas',[Cap((k*-.03,.0,.0),(k*.06,-.02,.02),.05,.05),Cap((k*.05,-.03,.03),(k*.085,-.17,.06),.062,.028)],.04,.01,14)
    # lengua (boca abierta al morder)
    ab=hw*.4+hh; j=M.bone('jw','hd',(0,-.17,.18),Rx(.12+ab*.5)); M.add(j,'pmas',Ell((0,-.02,.05),(.11,.05,.075)),.02); M.add(j,'plen',[Ell((0,.015,.1),(.05,.022,.055)),Ell((0,-.035,.14),(.043,.05,.02))],.03)
    # collar rojo con chapa
    M.add('b','pcol',Tor((0,.14,.27),.2,.034,None,Rx(-.75)))
    M.add('b','colm',Ell((0,.0,.48),(.045,.045,.02)))
