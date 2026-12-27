# 8.54 (solo APK): la Momia Escarlata, jefa de la gran pirámide de Bellwood, con la foto de Ventisca (26 dic 2026): altísima y flaca, tocado y falda
# rojos con franjas de oro, ojos y rendijas de luz magenta entre las vendas, mangas de vendas hasta el suelo y dos cintas larguísimas que flotan. Esculpido.
from modelos_26_laminas import *
mat('mev','3a3428 5e5644 8a8068 b4aa8c d6ceb0 f0ead2','wrap'); mat('mes','1c1610 342a20 54483a','wrap'); mat('mer','2a0408 4e080e 7c1016 a81c20 cc3a30 ea7458','cloth'); mat('meo','4a2c06 805410 bc861c e8ba38 fadc78 fff6c4','metal'); mat('mel','900868 d01ca0 ff3cc8 ff8ce4 ffe4fa','glow')
MAG=(255,70,200)
def raja(M,b,L,r=.017,e=.55): M.add(b,'mel',[Cap(p,q,r,r*.55) for p,q in L],0,e=e)   # rendija de luz entre las vendas
@modelo('bw_momia_roja',size=(216,226))
def f(M,s):
    w,h=min(1,s.wind),s.hit; cuer(M,s,1.,1.24,.33,.66,.8,.05,1.08,1.12,1.,.44,.13,2.1,-1,'zarpas',.05,.42); T='torso'; gl=.45+.3*s.gl
    # tronco flaco de vendas: hombros anchos, cintura de avispa
    M.add(T,'mev',[Ell((0,.52,.0),(.27,.17,.16)),Cap((0,.42,.01),(0,.06,0),.17,.105),Ell((0,.66,.0),(.13,.1,.11))],.08,.02,14); M.add('root','mev',Ell((0,-.02,0),(.15,.1,.13)),0,.016,14)
    M.add(T,'mes',[Cap((-.2,.44-.09*i,.13-.012*i),(.2-.03*i,.4-.09*i,.13-.012*i),.012,.012) for i in range(4)],0)
    raja(M,T,[((-.2,.58,.13),(-.05,.5,.165)),((.05,.46,.165),(.2,.56,.13)),((-.1,.32,.145),(.09,.27,.145)),((-.06,.16,.125),(.08,.2,.125))],.019,gl); M.light(T,(0,.42,.4),.5,.3*(1+s.gl),MAG)
    # falda de tablas rojas con filo de oro, cinturón y delantal dorado
    for i in range(11):
        a=i/11*TAU; c=M.bone(f'fl{i}','root',(np.sin(a)*.16,.03,np.cos(a)*.14),Ry(a)@Rx(-.3-.05*s.sn(i*1.7)-(.22*s.wk+.25*h)*(.25+max(0,-np.cos(a)))-.24*abs(s.st)*max(0,np.cos(a))))
        M.add(c,'mer',Poly([(-.07,.04),(.07,.04),(.13,-.56),(-.13,-.56)],.022,rnd=.006),0,.006,9); M.add(c,'meo',[Poly([(-.13,-.5),(.13,-.5),(.136,-.6),(-.136,-.6)],.03,rnd=.004),Poly([(-.12,-.4),(.12,-.4),(.122,-.44),(-.122,-.44)],.028,rnd=.003)])
    M.add('root','meo',[Tor((0,.06,0),.17,.04,None,Rx(H)),Ell((0,.05,.19),(.06,.06,.03))]); M.add('root','mel',Ell((0,.05,.215),(.028,.03,.02)),0,e=.7)
    c=M.bone('tb','root',(0,.02,.2),Rx(-.2-.3*abs(s.st)-.2*h)); M.add(c,'meo',Poly([(-.065,.02),(.065,.02),(.1,-.66),(0,-.8),(-.1,-.66)],.028,rnd=.005)); M.add(c,'mer',Poly([(-.03,-.04),(.03,-.04),(.055,-.6),(0,-.68),(-.055,-.6)],.04,rnd=.004))
    # piernas larguísimas
    for n,k in KN:
        M.add('th'+n,'mev',Cap((0,.0,0),(0,-.27,0),.05,.04),0,.014,14); M.add('sn'+n,'mev',[Cap((0,.0,0),(0,-.28,0),.042,.032),Ell((0,-.335,.04),(.043,.024,.08))],.03,.014,14); M.add('sn'+n,'mes',[Cap((-.036,-.07-.08*i,.026),(.036,-.09-.08*i,.026),.005,.005) for i in range(3)])
        raja(M,'sn'+n,[((-.03,-.03,.034),(.03,-.07,.034)),((-.03,-.19,.03),(.03,-.16,.03))],.008,gl)
        # brazos: hombro vendado, antebrazo y manga ancha de vendas que barre el suelo
        M.add('sh'+n,'mev',Ell((k*.03,.02,0),(.115,.1,.11)),0,.016,14); M.add('up'+n,'mev',Cap((0,-.02,0),(0,-.4,0),.068,.055),0,.016,14); raja(M,'up'+n,[((-.05,-.12,.05),(.05,-.17,.05)),((-.05,-.3,.045),(.045,-.25,.045))],.013,gl)
        M.add('fo'+n,'mev',Cap((0,.0,0),(0,-.44,0),.062,.085),0,.02,14); raja(M,'fo'+n,[((-.05,-.14,.06),(.055,-.2,.065)),((-.06,-.36,.075),(.06,-.3,.075))],.014,gl)
        jir(M,s,'fo'+n,'mev',(0,-.3,0),np.linspace(0,TAU,7)[:-1],.62,.085,(.07,.07),.13,.06,.12,.2,3+k,'mel',.88,-.5,.02,1.,'mev',1.35)
        garfio(M,'ha'+n,'mes',k,(0,-.03,.01),.2,.03,3,.065,.4,h,'mev')
        # cinta larguísima que sale del hombro, sube en arco y vuelve a bajar
        P=lambda t,k=k:(k*(.14+.95*np.sin(min(1,t*1.12)*2.5)**.9*(1-.1*t)+.05*s.sn(t*5+k)),.1+.5*np.sin(t*2.2)-1.75*t**2.3+.05*s.sn(t*6),-.12-.35*np.sin(t*3)-.12*s.wk+.5*h*t+.06*s.sn(t*4,1))
        M.add('sh'+n,'mev',chain(P,17,.036,.03),.0,.006,14); M.add('sh'+n,'mev',Ell(P(1),(.045,.07,.02)),0,.006,14)
    # cabeza: máscara estrecha con morro, ojos magenta y tocado de rayas rojas y oro
    M.add('head','mev',[Ell((0,.12,.02),(.115,.15,.12)),Cap((0,.05,.09),(0,-.05,.13),.06,.036)],.05,.012,14); M.add('head','mes',[Ell((k*.055,.105,.115),(.05,.032,.03),None,Rz(-k*.35)) for k in (-1,1)]+[Cap((0,.0,.165),(0,-.04,.165),.01,.008)]+[Cap((-.03,-.05,.16),(.03,-.05,.16),.008,.008)])
    M.add('head','mel',[Ell((k*.055,.105,.138),(.046,.024,.02),None,Rz(-k*.35)) for k in (-1,1)],0,e=.6); M.light('head',(0,.1,.35),.42,.45*(1+s.gl),MAG)
    st=lambda p:(np.floor((p[:,1]*.8+np.hypot(p[:,0],p[:,2]*.3))*15)%2)<1
    M.add('head','mer',[Ell((0,.19,-.04),(.175,.15,.17)),Ell((0,.05,-.11),(.2,.2,.1))],.05,0,9,front=('meo',st)); [M.add('head','mer',Poly([(k*-.03,.2),(k*.05,.2),(k*.17,-.26),(k*-.01,-.3)],.055,(k*.125,.05,.0),Ry(-k*.3)),0,0,9,front=('meo',lambda p:(np.floor(p[:,1]*15)%2)<1)) for k in (-1,1)]
    M.add('head','mer',Poly([(-.06,.1),(.06,.1),(.09,-.34),(0,-.42),(-.09,-.34)],.05,(0,-.02,-.17),Rx(.1)),0,0,9,front=('meo',lambda p:(np.floor(p[:,1]*15)%2)<1))
    M.add('head','meo',[Tor((0,.2,.0),.165,.026,None,Rx(H-.28))]+[cuernoS_ for cuernoS_ in [chain(lambda t:(0,.22+.17*np.sin(t*2.1),.15+.12*t-.06*np.sin(t*3)),6,.03,.026)]]+[Ell((0,.38,.24),(.03,.04,.035))]); M.add('head','mel',[Ell((k*.02,.39,.265),(.01,.01,.01)) for k in (-1,1)],0,e=.8)
