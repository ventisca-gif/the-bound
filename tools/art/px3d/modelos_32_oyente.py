# 8.72: Zhorak, el Oyente (historia del Transmutador, solo APK): gigante que recorre los mundos buscando sonidos para tapar el silencio.
# Yelmo sin cara con una rendija de luz, dos bocinas enormes por orejas, una jaula en el pecho con núcleos robados y un manto roto. Esculpido.
from comun import *
from modelos_02_golems import golem, dedos
mat('ozA','0a0c18 161a30 262e50 3c4a78 5c70a8 8ca4d8 ccdcff','metal'); mat('ozB','06060c 0e0e1a 1a1a2c 2a2a42 44445e','metal'); mat('ozO','3c2206 7c4a10 bc8424 ecc050 fff0a8','metal')
mat('ozM','0c0418 1c0a34 321454 502680 7844b4 a878dc','cloth'); mat('ozF','060210 0e061e 180a30 241044','cloth'); mat('ozL','30b8c8 80f0f0 d8ffff ffffff','glow'); mat('ozV','020208 04040c 080816','plain'); mat('ozR','c02848 ff6070 ffc0b8','glow'); mat('ozY','d08a10 ffd040 fff4b0','glow'); mat('ozG','2c9a28 78f050 dcffb0','glow'); mat('ozC','2058c0 58a8ff c8e8ff','glow')
CIAN=(110,240,240)
@modelo('sn_zhorak',size=(300,320))
def f(M,s):
    M.tilt=.09; T=dict(w=1.02,sx=.56,sy=.74,hy=.98,hz=.1,hip=.95,hs=1.05,arm=1.16,fs=1.3,sp=.3,lx=.24,ls=1.35,atk='suelo'); golem(M,s,T); w,h=s.wind,s.hit
    # torso: campana de metal oscuro con costillas doradas
    M.add('torso','ozA',[Ell((0,.6,.0),(.5,.36,.33)),Ell((0,.26,.02),(.33,.32,.25))],.1,.008,10); M.add('root','ozB',Ell((0,-.02,0),(.31,.2,.26)),0)
    M.add('torso','ozV',Ell((0,.5,.2),(.27,.27,.17)),0)
    for j,(x,y,c,m) in enumerate(((-.11,.62,.085,'ozG'),(.11,.64,.078,'ozC'),(0,.48,.1,'ozY'),(-.13,.35,.07,'ozR'),(.13,.35,.08,'ozL'))): M.add('torso',m,Dia((x,y+.012*s.sn(j*1.7),.33),(c,c*1.35,c)),0,e=.75+.2*s.gl)
    M.light('torso',(0,.5,.6),.9,.45*(1+s.gl),(200,240,170))
    M.add('torso','ozO',[Cap((x,.24,.3+.04*(1-abs(x)*3)),(x*1.05,.78,.29+.05*(1-abs(x)*3)),.02,.02) for x in (-.24,-.08,.08,.24)]+[Cap((-.3,y,.25),(0,y,.375),.024,.024) for y in (.24,.78)]+[Cap((.3,y,.25),(0,y,.375),.024,.024) for y in (.24,.78)],0)
    # cuello de placas y faldón rasgado
    M.add('torso','ozO',Tor((0,.93,.02),.24,.045,None,Rx(.1)),0); M.add('torso','ozB',Cap((0,.85,0),(0,1.0,.05),.15,.13),0)
    for j in range(9):
        a=-2.1+j*.525; p=V(np.sin(a)*.32,.02,np.cos(a)*.26); L=.62+.12*np.sin(j*2.1); M.add('root','ozM' if j%2 else 'ozF',chain(lambda t,p=p,a=a,j=j,L=L:tuple(p+V(np.sin(a)*.16*t+.03*np.sin(s.t+j+t*3)*t,-L*t,np.cos(a)*.13*t-.1*s.wk*t)),7,.105,.045),.02,.01,12)
    M.add('root','ozO',[Cap((-.3,.03,.14),(0,-.02,.27),.045,.05),Cap((.3,.03,.14),(0,-.02,.27),.045,.05),Dia((0,-.05,.31),(.085,.11,.05))],0)
    # manto que cae por la espalda
    for j in range(9): x=(j-4)*.13; M.add('torso','ozM' if j%2 else 'ozF',chain(lambda t,x=x,j=j:(x*(1+.55*t)+.03*np.sin(s.t+j+t*4)*t,.84-1.62*t-.12*np.sin(j*2.6)*t,-.24-.24*t-.16*s.wk*t-.2*h*t+.03*np.sin(s.t*1+j)*t),9,.11,.07),.03,.012,12)
    # yelmo sin rostro: rendija de luz, cresta y dos bocinas
    M.add('head','ozA',[Ell((0,.12,.0),(.2,.27,.21)),Ell((0,-.06,.05),(.13,.15,.13))],.05); M.add('head','ozB',[Cap((0,.36,.08),(0,.4,-.16),.045,.03),Cap((0,.3,.17),(0,.37,.06),.03,.04)],.02)
    M.add('head','ozV',Ell((0,.08,.18),(.075,.21,.06)),0); M.add('head','ozL',Cap((0,-.08,.235),(0,.24,.225),.02,.024),0,e=1.); M.light('head',(0,.1,.45),.6,.6*(1+s.gl),CIAN)
    for k in (-1,1):
        b=V(k*.17,.13,-.02); e=V(k*(.66+.03*s.sn(k)),.5+.05*s.sn(.4)-.12*h+.1*w,.1); n=8
        curva=lambda t,b=b,e=e,k=k:tuple(b*(1-t)+e*t+V(0,-.13*np.sin(t*np.pi),0))
        M.add('head','ozO',chain(curva,n,.05,.1),.02); d=e-V(*curva(.86)); d=d/ln(d); t2=e+d*.0
        M.add('head','ozO',Cone(tuple(t2-d*.08),tuple(t2+d*.3),.1,.31),0); M.add('head','ozV',Ell(tuple(t2+d*.26),(.245,.245,.09),None,look(tuple(d))@Rx(np.pi/2)),0)
        M.add('head','ozO',Tor(tuple(t2+d*.3),.305,.03,None,look(tuple(d))@Rx(np.pi/2)),0); M.add('head','ozL',Ell(tuple(t2+d*.2),(.07,.07,.07)),0,e=.9); M.light('head',tuple(t2+d*.45),.5,.4*(1+s.gl),CIAN)
        # antenas finas que tiemblan
        M.add('head','ozB',[Cap((k*.1,.33,-.08),(k*(.2+.02*s.sn(k+1,2)),.78,-.2),.02,.008)],0); M.add('head','ozL',Ell((k*(.2+.02*s.sn(k+1,2)),.79,-.2),(.03,.03,.03)),0,e=1.)
    for n,k in (('L',-1),('R',1)):
        # hombreras de campana, brazos largos con anillos y manos de dedos finos
        M.add('sh'+n,'ozA',[Ell((k*.05,.05,0),(.26,.2,.25))],0); M.add('sh'+n,'ozO',[Tor((k*.05,-.05,0),.235,.03,None,Rz(k*.15))],0); M.add('sh'+n,'ozA',[Cone((k*.12,.16,-.02),(k*.24,.44,-.06),.07,.006),Cone((k*.02,.2,-.02),(k*.06,.4,-.05),.055,.006)],0)
        M.add('up'+n,'ozB',Cap((0,-.05,0),(0,-.36,0),.1,.085),0); M.add('up'+n,'ozO',Tor((0,-.24,0),.1,.02),0)
        M.add('fo'+n,'ozA',[Cap((0,-.02,0),(0,-.36,.0),.1,.145)],0); M.add('fo'+n,'ozO',[Tor((0,y,0),r,.02) for y,r in ((-.12,.118),(-.34,.148))],0); M.add('fo'+n,'ozL',Cap((0,-.17,.12),(0,-.29,.135),.014,.014),0,e=.9)
        M.add('ha'+n,'ozB',Ell((0,-.05,.0),(.11,.1,.1)),0)
        for u in range(4): x=(u-1.5)*.062; q=.05+.12*h; M.add('ha'+n,'ozA',[Cap((x,-.08,.04),(x*1.5,-.21,.09-q*.3),.034,.028),Cap((x*1.5,-.21,.09-q*.3),(x*1.6,-.34,.05-q),.027,.01)],.01)
        M.add('ha'+n,'ozA',[Cap((-k*.1,-.03,.05),(-k*.17,-.15,.11),.034,.026),Cap((-k*.17,-.15,.11),(-k*.15,-.25,.12),.025,.01)],.01)
        M.add('th'+n,'ozB',Cap((0,0,0),(0,-.27,0),.13,.11),0); M.add('th'+n,'ozA',Ell((0,-.24,.05),(.13,.13,.12)),0); M.add('sn'+n,'ozA',[Cap((0,-.02,.0),(0,-.27,.01),.105,.15)],0); M.add('sn'+n,'ozO',Tor((0,-.2,.01),.145,.022),0)
        M.add('sn'+n,'ozA',[Ell((0,-.3,.08),(.165,.085,.23))],0); M.add('sn'+n,'ozO',[Cone((x,-.31,.25),(x*1.2,-.34,.37),.035,.005) for x in (-.08,0,.08)],0)
    # hilos de sonido que orbitan
    for j in range(6): a=j*TAU/6+s.t*(1 if s.a=='idle' else .5); r=.82+.06*np.sin(j*2.3); M.add('torso',('ozG','ozY','ozR','ozC','ozL','ozY')[j],Dia((np.sin(a)*r,.55+.22*np.sin(j*1.9)+.03*s.sn(j),np.cos(a)*r*.62),(.03,.05,.03)),0,e=1.)
