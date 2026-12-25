# EJEMPLOS humanos en Poligonal (ver modelos_12_pendientes.py)
from modelos_11_humanos import *
for n,b in dict(fan='58d8c4',fao='1f8a8a',faz='22485a',fal='b8fff0',zpi='7a9a58',zpo='5a7a40',zaz='34508c',zao='22345e',zpa='5a4632').items(): C(n,b)
mat('qojf','20b0a0 90fff0 ffffff','glow')
@hum('pirata_fantasma',alto=86)
def f(M,s):
    heroe(M,s,hs=1.5,sx=.35,sy=.5,sp=.44,hy=.72,ls=1.15,ab=.22); tronco(M,s,'qfan','qfaz','qoro',1.); M.add('torso','qfaz',[Poly([(-.09*k,.64),(-.31*k,.48),(-.23*k,.02),(-.1*k,.02)],.03,(0,0,.185),rnd=0) for k in (-1,1)]); M.add('torso','qoro',[Pri((k*.095,.6,.205),(k*.1,.05,.205),.016,.016,4) for k in (-1,1)]); brazos(M,'qfaz','qfan','qfaz','qoro',1.12); [hombrera(M,n,'qfaz','qoro',.95) for n in 'LR']; piernas(M,'qfao','qfaz','qoro'); falda(M,s,'qfaz','qoro',.5,.15,(-1.2,1.2,-2.,2.,-2.8,2.8)); capa(M,s,'qfao',.95,.95)
    cara(M,'qfan','qojf','qfaz',glo=True); M.add('head','qfal',[Pua((x,-.0,.12),(x*1.2,-.3+.9*abs(x),.17),.055,4) for x in (-.13,-.065,0,.065,.13)]); pelo(M,'qfal','largo',.42,s)
    M.add('head','qfaz',[Pri((0,.27,0),(0,.31,0),.27,.29,3,1.,.52),Pri((0,.3,-.02),(0,.45,-.02),.21,.15,7)]); [M.add('head','qfaz',Poly([(-.25,-.03),(.25,-.03),(.17,.11),(0,.15),(-.17,.11)],.022,(np.sin(a)*.17,.32,np.cos(a)*.17),Ry(a)@Rx(.25),rnd=0)) for a in (0,2.09,-2.09)]; M.add('head','qoro',[Cap((-.17,.425,.2),(0,.465,.215),.014,.014),Cap((.17,.425,.2),(0,.465,.215),.014,.014),Dia((0,.38,.215),(.055,.065,.025))]); M.add('head','qfal',[Pua((.14,.36,.0),(.34,.6,-.2),.06,4),Pua((.12,.34,-.04),(.4,.44,-.24),.05,4)])
    c=curva(M,s,'qfal',1.08); M.light('torso',(0,.35,.35),.7,.25*(1+s.gl),TEAL); M.light('head',(0,.13,.25),.35,.35,TEAL)
@hum('sv_zombi',alto=76)
def f(M,s):
    heroe(M,s,hs=1.55,sx=.33,sy=.5,sp=.3,hy=.7,hz=.06,ls=1.12,ab=.18,lx=.14,two=1); w,h=min(1,s.wind),s.hit
    for n,k in (('L',-1),('R',1)):   # brazos estirados hacia delante
        a=1.5+.12*k*s.st+.05*s.sn(k)+.75*w-.35*h-(.18 if k>0 else 0); M.bone('up'+n,'torso',(k*.36,.45,0),Rx(-a)@Rz(k*.12)); M.bone('fo'+n,'up'+n,(0,-.31,0),Rx(-.1-.25*w)); M.bone('ha'+n,'fo'+n,(0,-.32,0),Rx(.35-.3*h))
    M.B['torso']=(M.B['torso'][0],M.B['torso'][1]); tronco(M,s,'qzaz','qcue','qgro',1.); M.add('torso','qcue',Pri((-.2,.6,.12),(.18,.12,.17),.032,.032,4,.6)); M.add('torso','qzao',[Poly([(-.09,.0),(.0,.1),(.07,-.02),(.0,-.09)],.012,(.1,.3,.215),rnd=0)]); M.add('torso','qzpi',Poly([(-.05,.0),(.0,.06),(.04,-.01),(.0,-.05)],.014,(.1,.3,.22),rnd=0)); brazos(M,'qzaz','qzpi','qzpi',None,1.12)
    for n,k in (('L',-1),('R',1)): M.add('fo'+n,'qzaz',[Pua((q*.05,-.0,z),(q*.09,-.17,z*1.7),.05,4) for q,z in ((-1,.03),(1,.04),(0,-.05))]); M.add('ha'+n,'qzpo',[Pua((x,-.09,.04),(x*1.3,-.21,.09),.03,4) for x in (-.055,0,.055)])
    piernas(M,'qzpa','qcuo'); [M.add('sn'+n,'qzpa',[Pua((q*.07,.0,z),(q*.12,-.2,z*1.5),.06,4) for q,z in ((-1,.05),(1,.05),(0,-.08),(0,.1))]) for n in 'LR']; falda(M,s,'qzaz',None,.2,.14)
    cara(M,'qzpi','qojr','qneg',ceja=0,glo=True); M.add('head','qneg',Box((0,.02-.02*h,.16),(.07,.022+.03*h,.008),.002)); M.add('head','qhue',[Pri((x,.04,.17),(x,.0,.17),.014,.01,4) for x in (-.045,.0,.045)]); M.add('head','qzpo',[Poly([(-.03,-.05),(.04,-.02),(.02,.05),(-.03,.04)],.01,(-.115,.05,.14),Ry(-.5),rnd=0)]); pelo(M,'qneg','revuelto'); M.add('head','qros',Pri((.06,.27,.17),(.14,.2,.16),.012,.012,4))
